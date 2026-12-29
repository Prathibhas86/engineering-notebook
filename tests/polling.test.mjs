import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { schedule, mockRows, retryPlan } from '../src/lib/polling.ts';

const { AbortController } = globalThis;

test('immediate starts, overlap and completion-relative schedules', () => {
  const rows = schedule(2, 3);
  assert.deepEqual(
    rows.map((r) => r.start),
    [0, 2, 4, 6, 0, 5, 10, 15],
  );
  assert.equal(rows.filter((r) => r.start <= 2 && r.end > 2).length, 3);
  for (let duration = 1; duration <= 6; duration++) {
    for (let gap = 1; gap <= 5; gap++) {
      const [a, b, , , c, d] = schedule(gap, duration);
      assert.equal(b.start < a.end, duration > gap);
      assert.equal(d.start - c.end, gap);
    }
  }
});
test('client abort interrupts a pending mock and rejects future uses of the signal', async () => {
  const controller = new AbortController();
  const work = mockRows(10000, 'Success', controller.signal);
  controller.abort();
  await assert.rejects(work, { name: 'AbortError' });
  await assert.rejects(mockRows(0, 'Success', controller.signal), {
    name: 'AbortError',
  });
});
test('mock outcomes after checking HTTP status', async () => {
  const { signal } = new AbortController();
  assert.equal(await mockRows(0, 'Success', signal), '2 rows');
  for (const outcome of ['HTTP 404', 'HTTP 503', 'Network failure']) {
    await assert.rejects(mockRows(0, outcome, signal), { message: outcome });
  }
});
test('full jitter samples stay below capped ceilings within the retry budget', () => {
  assert.deepEqual(retryPlan(1000, 0), []);
  const attempts = retryPlan(2000, 5);
  assert.deepEqual(
    attempts.map((r) => r.cap),
    [2000, 4000, 8000, 8000],
  );
  assert.deepEqual(
    attempts.map((r) => r.wait),
    [1000, 3000, 2000, 5000],
  );
});

const article = readFileSync(
  new URL('../src/content/blog/javascript-polling.mdx', import.meta.url),
  'utf8',
);
test('readRows checks HTTP status before parsing and propagates body errors', async () => {
  const source = article.match(/async function readRows[^]*?\n}/)[0];
  const read = new Function('fetch', source + '\nreturn readRows')(
    async (response) => response,
  );
  const signal = new AbortController().signal;
  await assert.rejects(read({ ok: false, status: 404 }, signal), /HTTP 404/);
  await assert.rejects(
    read(
      {
        ok: true,
        json: async () => {
          throw new SyntaxError();
        },
      },
      signal,
    ),
    SyntaxError,
  );
  assert.deepEqual(
    await read({ ok: true, json: async () => [1, 2] }, signal),
    [1, 2],
  );
});
test('article loader drops late failures, stale successes and cancelled updates', async () => {
  const source = article.match(/function createLoader[^]*?\n}/)[0];
  const create = new Function('readRows', source + '\nreturn createLoader')(
    (request) => request,
  );
  const views = [];
  const load = create((view) => views.push(view));
  const controller = new AbortController();
  const old = Promise.withResolvers();
  const failed = Promise.withResolvers();
  const first = load(old.promise, controller.signal);
  const second = load(failed.promise, controller.signal);
  await load(['latest'], controller.signal);
  old.resolve(['stale']);
  failed.reject(new Error('stale'));
  await Promise.all([first, second]);
  assert.deepEqual(
    views.filter((v) => v.state !== 'loading'),
    [{ state: 'success', rows: ['latest'] }],
  );
  const last = load(['ignored'], controller.signal);
  controller.abort();
  await last;
  assert.equal(views.at(-1).state, 'loading');
});

test('article unsubscribe clears the producer interval', (t) => {
  t.mock.timers.enable({ apis: ['setInterval'] });
  const source = article.match(/function subscribe[^]*?\n}/)[0];
  const subscribe = new Function(source + '\nreturn subscribe')();
  const received = [];
  const unsubscribe = subscribe((value) => received.push(value), 1000);
  t.mock.timers.tick(2000);
  unsubscribe();
  t.mock.timers.tick(5000);
  assert.deepEqual(received, [1, 2]);
});

test('article effect waits for settlement and cleans up both active and waiting polls', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const source = article.match(/function useRows[^]*?\n}/)[0];
  let cleanup;
  const calls = [],
    views = [];
  const useRows = new Function(
    'useState',
    'useEffect',
    'readRows',
    source + '\nreturn useRows',
  )(
    (initial) => [initial, (view) => views.push(view)],
    (setup) => {
      cleanup = setup();
    },
    (url, signal) => {
      assert.equal(url, '/grid');
      const work = Promise.withResolvers();
      calls.push(work);
      signal.addEventListener('abort', () => work.reject(signal.reason), {
        once: true,
      });
      return work.promise;
    },
  );
  useRows('/grid', 1000);
  t.mock.timers.tick(5000);
  assert.equal(calls.length, 1);
  calls[0].resolve([]);
  await Promise.resolve();
  t.mock.timers.tick(999);
  assert.equal(calls.length, 1);
  t.mock.timers.tick(1);
  assert.equal(calls.length, 2);
  cleanup();
  await Promise.resolve();
  t.mock.timers.tick(5000);
  assert.equal(calls.length, 2);
  assert.deepEqual(
    views.map((v) => v.state),
    ['loading', 'success'],
  );
  useRows('/grid', 1000);
  calls[2].reject(new Error('503'));
  await Promise.resolve();
  assert.equal(views.at(-1).state, 'error');
  cleanup();
  t.mock.timers.tick(5000);
  assert.equal(calls.length, 3);
});
