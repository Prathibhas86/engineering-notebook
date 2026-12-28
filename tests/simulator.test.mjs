import test from 'node:test';
import assert from 'node:assert/strict';
import { Simulator, fleetLimit } from '../src/lib/simulator.ts';

test('factory presets, strategy changes and independent clones', () => {
  const sim = new Simulator();
  assert.deepEqual(sim.snapshot().active, {
    id: 1,
    kind: 'Normal',
    capacity: 6,
    charge: 6,
    x: 3,
    y: 3,
    mode: 'Walk',
    status: 'Ready',
  });
  const move = (direction) =>
    sim.dispatch({ action: 'move', direction }).active;
  move('Right');
  const source = sim.dispatch({ action: 'strategy', mode: 'Dash' }).active;
  assert.equal(source.x, 4);
  assert.equal(source.charge, 5);
  const copy = sim.dispatch({ action: 'clone' }).active;
  assert.equal(copy.mode, 'Dash');
  assert.equal(copy.charge, 6);
  assert.notEqual(copy.id, source.id);
  assert.equal(move('Right').x, 3);
  sim.dispatch({ action: 'strategy', mode: 'Walk' });
  assert.deepEqual(sim.dispatch({ action: 'select', id: 1 }).active, source);
  assert.equal(move('Right').x, 6);
  const a = sim.dispatch({ action: 'create', kind: 'Aggressive' }).active;
  const d = sim.dispatch({ action: 'create', kind: 'Defensive' }).active;
  assert.deepEqual(
    [a.capacity, a.mode, d.capacity, d.mode],
    [8, 'Dash', 10, 'Walk'],
  );
});
test('partial and fully blocked moves charge only traversed cells', () => {
  const sim = new Simulator();
  sim.dispatch({ action: 'strategy', mode: 'Dash' });
  const move = (direction) =>
    sim.dispatch({ action: 'move', direction }).active;
  assert.equal(move('Up').y, 1);
  const edge = move('Up');
  assert.deepEqual([edge.y, edge.charge, edge.status], [0, 3, 'Edge']);
  assert.deepEqual(move('Up'), edge);
  assert.equal(move('Down').charge, 1);
  const empty = move('Down');
  assert.deepEqual([empty.y, empty.charge, empty.status], [3, 0, 'Exhausted']);
  assert.deepEqual(move('Right'), empty);
  assert.equal(
    sim.snapshot().entries.at(-1).label,
    'R1 · Facade → Battery → Status',
  );
  const reset = sim.dispatch({ action: 'reset' }).active;
  assert.deepEqual(
    [reset.mode, reset.charge, reset.status],
    ['Dash', 6, 'Ready'],
  );
});
test('cannot jump through another robot', () => {
  const sim = new Simulator();
  sim.dispatch({ action: 'create', kind: 'Aggressive' });
  sim.dispatch({ action: 'move', direction: 'Down' });
  sim.dispatch({ action: 'move', direction: 'Right' });
  const blocked = sim.dispatch({ action: 'move', direction: 'Right' }).active;
  assert.deepEqual(
    [blocked.x, blocked.y, blocked.charge, blocked.status],
    [2, 3, 5, 'Occupied'],
  );
});
test('fleet bounds, snapshot isolation, history and restart', () => {
  const sim = new Simulator();
  for (let i = 0; i < 60; i++) sim.dispatch({ action: 'clone' });
  const s = sim.snapshot();
  assert.equal(s.robots.length, fleetLimit);
  assert.equal(new Set(s.robots.map((r) => r.x + ',' + r.y)).size, fleetLimit);
  assert.equal(s.entries.length, 50);
  s.robots[0].charge = -1;
  assert.equal(sim.snapshot().robots[0].charge, 6);
  assert.equal(sim.dispatch({ action: 'clear' }).entries.length, 0);
  assert.deepEqual(
    sim.dispatch({ action: 'restart' }),
    new Simulator().snapshot(),
  );
});
