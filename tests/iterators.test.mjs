import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { counter } from '../src/lib/three-yields.js';
import { compareWork, integers, pages, take } from '../src/lib/iterators.ts';

test('a three-yield cursor stays suspended until the fourth advance', () => {
  const it = counter();
  assert.equal(it[Symbol.iterator](), it);
  assert.deepEqual(it.next(99), { value: 1, done: false });
  assert.deepEqual(it.next(5), { value: 6, done: false });
  assert.deepEqual(it.next(), { value: 7, done: false });
  for (let i = 0; i < 2; i++)
    assert.deepEqual(it.next(), { value: undefined, done: true });
  assert.deepEqual([...counter()], [1, 2, 3]);
});

test('return and uncaught throw close only the selected cursor', () => {
  const a = counter(),
    b = counter();
  a.next();
  assert.deepEqual(a.return('stop'), { done: true, value: 'stop' });
  assert.equal(a.next().done, true);
  assert.equal(b.next().value, 1);
  assert.throws(() => b.throw(new Error('Stopped')), /Stopped/);
  assert.equal(b.next().done, true);
});

test('bounded work agrees with native eager array results', () => {
  for (let limit = 0; limit <= 12; limit++) {
    const input = Array.from({ length: limit }, (_, i) => i + 1);
    assert.deepEqual(take(integers(), limit), input);
    const { eager, lazy, all, first } = compareWork(limit);
    assert.deepEqual(
      first,
      input.map((n) => n ** 2),
    );
    assert.deepEqual(first, all);
    assert.equal(eager, 12);
    assert.equal(lazy, limit);
  }
  for (const n of [-1, 0.1, Infinity, NaN])
    assert.throws(() => take(integers(), n), RangeError);
});

test('take does not overread and break closes the generator', () => {
  let reads = 0,
    closed = false;
  function* items() {
    try {
      while (true) yield ++reads;
    } finally {
      closed = true;
    }
  }
  const it = items();
  assert.deepEqual(take(it, 0), []);
  assert.equal(reads, 0);
  assert.deepEqual(take(it, 2), [1, 2]);
  assert.equal(reads, 2);
  assert.equal(closed, true);
  assert.equal(it.next().done, true);
});

test('async pagination only reads on demand and never requests a fourth page', async () => {
  const calls = [];
  async function read(page) {
    calls.push(page);
    return [page];
  }
  const it = pages(read);
  assert.deepEqual(calls, []);
  assert.deepEqual(await it.next(), { value: [1], done: false });
  await it.return();
  assert.deepEqual(calls, [1]);
  calls.length = 0;
  const output = [];
  for await (const rows of pages(read)) output.push(...rows);
  assert.deepEqual(calls, [1, 2, 3]);
  assert.deepEqual(output, calls);
  const failed = pages(async () => {
    throw new Error('offline');
  });
  await assert.rejects(failed.next(), /offline/);
  assert.equal((await failed.next()).done, true);
});

test('article examples match native cursor, delegation, cleanup and preview behavior', async () => {
  const text = readFileSync(
    new URL(
      '../src/content/blog/javascript-iterators-generators.mdx',
      import.meta.url,
    ),
    'utf8',
  );
  const snippets = [...text.matchAll(/```js\n([\s\S]*?)```/g)].map(
    (match) => match[1],
  );
  const logs = [];
  const run = (i, tail = '') =>
    new Function('console', snippets[i] + '\n' + tail)({
      log: (v) => logs.push(v),
    });
  run(0);
  assert.deepEqual(logs, [
    { value: 1, done: false },
    [1, 2, 3],
    { value: 2, done: false },
  ]);
  run(1);
  assert.equal(logs.at(-1), 'released');
  assert.deepEqual(run(2, 'return [...notebook()]'), [
    'intro',
    'example',
    'end',
  ]);
  run(3);
  assert.deepEqual(logs.at(-1), [1, 2, 3]);
  let reads = 0;
  await run(4, 'return preview')(async () => [++reads]);
  assert.equal(reads, 1);
});
