import { URL } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { timeline, servers, compare } from '../src/lib/promises.ts';

test('product schedules and group resolution', () => {
  const delays = [2, 2, 2, 2];
  assert.deepEqual(
    timeline(delays, true).map((j) => j.end),
    [2, 4, 6, 8],
  );
  assert.deepEqual(
    timeline(delays).map((j) => j.end),
    delays,
  );
  const rows = servers([4, 2, 1, 3]);
  assert.deepEqual(
    rows.map((r) => r.result),
    ['C → B → D → A', '[C, D]', '[A, B, C, D]', '[[A, B], [C, D]]'],
  );
  assert.deepEqual(
    rows.slice(1).map((r) => r.label),
    ['Historical · 3 s', 'Flat · 4 s', 'Nested · 4 s'],
  );
  assert.equal(servers([1, 2, 1, 3])[1].result, '[A, B]');
  assert.equal(servers(delays)[1].result, '[A, B]');
});

test('compare modeled results with native combinators for every failure selection', async () => {
  for (const delays of [
    [3, 1, 2],
    [1, 1, 1],
    [2, 3, 1],
  ]) {
    for (let mask = 0; mask < 8; mask++) {
      const fail = delays.map((_, i) => Boolean(mask & (1 << i)));
      const jobs = timeline(delays);
      const controls = jobs.map(() => Promise.withResolvers());
      const inputs = controls.map((c) => c.promise);
      const results = Promise.allSettled([
        Promise.all(inputs),
        Promise.allSettled(inputs),
        Promise.race(inputs),
        Promise.any(inputs),
      ]);
      for (const { id } of [...jobs].sort((a, b) => a.end - b.end)) {
        const i = jobs.findIndex((j) => j.id === id);
        if (fail[i]) controls[i].reject(id + ' error');
        else controls[i].resolve(id);
      }
      const expected = (await results).map(({ status, value, reason }, i) => {
        if (status === 'rejected')
          return reason instanceof AggregateError
            ? 'reject AggregateError [' + reason.errors.join(', ') + ']'
            : 'reject ' + reason;
        if (i === 1) value = value.map((v, k) => jobs[k].id + ' ' + v.status);
        return (
          'fulfill ' +
          (Array.isArray(value) ? '[' + value.join(', ') + ']' : value)
        );
      });
      assert.deepEqual(
        compare(delays, fail)
          .slice(1)
          .map((row) => row.result),
        expected,
      );
    }
  }
});

test('article pool bounds in-flight work and keeps input order', async () => {
  const article = readFileSync(
    new URL('../src/content/blog/javascript-promises.mdx', import.meta.url),
    'utf8',
  );
  const source = article.match(/async function loadProducts[^]*?\n}/)[0];
  let active = 0,
    peak = 0;
  const lookup = async (id) => {
    active++;
    peak = Math.max(active, peak);
    if (id === 'A') await Promise.resolve();
    await Promise.resolve();
    active--;
    return id;
  };
  const load = new Function('lookup', source + '\nreturn loadProducts')(lookup);
  const ids = ['A', 'B', 'C', 'D'];
  assert.deepEqual(await load(ids), ids);
  assert.equal(peak, 2);
  for (const limit of [1, 2, 3, 4, 8]) {
    peak = 0;
    assert.deepEqual(await load(ids, limit), ids);
    assert.equal(peak, Math.min(ids.length, limit));
    assert.equal(active, 0);
  }
  await assert.rejects(load(ids, 0), RangeError);
  assert.deepEqual(await load([]), []);
});

test('adoption locks in a pending outcome that can still reject', async () => {
  const outer = Promise.withResolvers();
  const inner = Promise.withResolvers();
  outer.resolve(inner.promise);
  outer.resolve('ignored');
  assert.equal(await Promise.race([outer.promise, 'pending']), 'pending');
  inner.reject(new Error('inner'));
  await assert.rejects(outer.promise, /inner/);
});

test('early rejection leaves the remaining operation running', async () => {
  const pending = Promise.withResolvers();
  const remaining = pending.promise.then((value) => value + 1);
  await assert.rejects(
    Promise.all([remaining, Promise.reject(new Error('failed'))]),
    /failed/,
  );
  pending.resolve(41);
  assert.equal(await remaining, 42);
});

test('empty iterables follow each combinator’s settlement rule', async () => {
  for (const empty of [[], new Set()]) {
    assert.deepEqual(await Promise.all(empty), []);
    assert.deepEqual(await Promise.allSettled(empty), []);
    await assert.rejects(
      Promise.any(empty),
      (error) => error.name === 'AggregateError' && error.errors.length === 0,
    );
    const race = Promise.race(empty);
    await Promise.resolve();
    assert.equal(await Promise.race([race, 'pending']), 'pending');
  }
});
