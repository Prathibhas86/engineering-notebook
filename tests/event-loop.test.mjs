import test from 'node:test';
import assert from 'node:assert/strict';
import { advance, buildTrace, experiments } from '../src/lib/event-loop.ts';

const expected = [
  ['hello', 'done'],
  ['enter', 'inside', 'leave'],
  ['start', 'end', 'timer'],
  ['start', 'end', 'promise', 'timer'],
  ['script', 'A', 'B', 'C'],
  ['before', 'caller', 'resumed'],
];
const traces = experiments.map(buildTrace);
for (const [i, example] of experiments.entries()) {
  test(example.title, () => {
    const frames = traces[i];
    assert.deepEqual(frames, buildTrace(example));
    const lines = example.source.split('\n');
    for (const [j, f] of frames.entries()) {
      if (f.line !== null) assert.ok(lines[f.line - 1]);
      if (j && f.output.length > frames[j - 1].output.length)
        assert.ok(lines[f.line - 1].includes(f.output.at(-1).result));
    }
    const end = frames.at(-1);
    assert.deepEqual(
      end.output.map((o) => o.result),
      expected[i],
    );
    for (const key of ['stack', 'timers', 'tasks', 'microtasks'])
      assert.deepEqual(end[key], []);
  });
}
test('stack order, pending timers and microtask checkpoints', () => {
  assert.ok(traces[1].some((f) => f.stack.join() === 'inner,outer,Script'));
  assert.ok(traces[2].some((f) => f.timers.length && !f.tasks.length));
  assert.ok(
    traces[3].some(
      (f) => f.tasks.length && f.microtasks.length && f.stack[0] === 'Script',
    ),
  );
  assert.ok(traces[4].some((f) => f.microtasks.join() === 'B,C'));
  assert.ok(
    traces[5].some(
      (f) =>
        f.microtasks.includes('Resume load') && f.stack.join() === 'Script',
    ),
  );
});
test('pause ignores stale ticks, playback stops and can restart', () => {
  const start = { index: 0, playing: false };
  const run = (state, action) => advance(state, action, 2);
  const next = run(run(start, 'play'), 'tick');
  const paused = run(next, 'pause');
  assert.deepEqual(run(paused, 'tick'), { index: 1, playing: false });
  const end = run(next, 'tick');
  assert.deepEqual(end, run(paused, 'step'));
  assert.deepEqual(end, { index: 2, playing: false });
  assert.deepEqual(run(end, 'play'), run(start, 'play'));
  assert.deepEqual(run(next, 'reset'), start);
});
