import { useState } from 'react';
import {
  Simulator,
  fleetLimit,
  kinds,
  modes,
  size,
  type Command,
  type Direction,
  type Kind,
  type Strategy,
} from '../lib/simulator';
import { ExperimentOutput } from './ExperimentOutput';
import './simulator.css';

const arrows: Record<Direction, string> = {
  Up: '↑',
  Left: '←',
  Down: '↓',
  Right: '→',
};
const keys: Record<string, Direction> = {
  ArrowUp: 'Up',
  ArrowDown: 'Down',
  ArrowLeft: 'Left',
  ArrowRight: 'Right',
  w: 'Up',
  s: 'Down',
  a: 'Left',
  d: 'Right',
};

export default function RobotSimulator() {
  const [model] = useState(() => new Simulator());
  const [{ robots, active, entries }, render] = useState(() =>
    model.snapshot(),
  );
  const [kind, setKind] = useState<Kind>('Normal');
  function send(command: Command) {
    render(model.dispatch(command));
  }
  const full = robots.length >= fleetLimit;
  return (
    <section className="sim" aria-label="Robot simulator">
      <div className="sim-toolbar">
        <label>
          Robot type
          <select
            value={kind}
            onChange={(event) => setKind(event.target.value as Kind)}
          >
            {kinds.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="sim-primary"
          disabled={full}
          onClick={() => send({ action: 'create', kind })}
        >
          Create robot
        </button>
        <button
          type="button"
          disabled={full}
          onClick={() => send({ action: 'clone' })}
        >
          Clone R{active.id}
        </button>
      </div>
      <div className="sim-label">
        Fleet · {robots.length}/{fleetLimit}
        {full && ' · Full'}
      </div>
      <div className="sim-fleet" role="group" aria-label="Select robot">
        {robots.map((r) => (
          <button
            type="button"
            key={r.id}
            aria-pressed={r.id === active.id}
            onClick={() => send({ action: 'select', id: r.id })}
          >
            <strong>
              R{r.id} · {r.kind}
            </strong>
            <span>
              ({r.x}, {r.y}) · {r.charge}/{r.capacity} power
            </span>
          </button>
        ))}
      </div>
      <div className="sim-body">
        <div>
          <div
            className="sim-board"
            role="img"
            aria-label={
              `${size} by ${size} grid. Top left is zero, zero. ` +
              robots.map((r) => `R${r.id} at ${r.x}, ${r.y}`).join('. ')
            }
            style={{ gridTemplateColumns: `repeat(${size},1fr)` }}
          >
            {Array.from({ length: size * size }, (_, i) => {
              const occupant = robots.find(
                (r) => r.x === i % size && r.y === Math.floor(i / size),
              );
              return (
                <span
                  key={i}
                  data-active={occupant?.id === active.id}
                  data-occupied={!!occupant}
                >
                  {occupant && (
                    <>
                      <svg
                        viewBox="0 0 24 18"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        aria-hidden="true"
                      >
                        <path d="M12 1v4M9 1h6M2 9v5m20-5v5" />
                        <rect x="5" y="5" width="14" height="12" rx="3" />
                        <path d="M9 9v4m6-4v4" />
                      </svg>
                      R{occupant.id}
                    </>
                  )}
                </span>
              );
            })}
          </div>
          <small>Top left (0, 0) · x right · y down</small>
        </div>
        <div className="sim-controls">
          <strong>
            R{active.id} · {active.kind}
          </strong>
          <div role="status" aria-atomic="true">
            <div>
              Position ({active.x}, {active.y}) · {active.status}
            </div>
            <div>
              Battery {active.charge}/{active.capacity}
            </div>
          </div>
          <progress
            aria-label="Battery"
            max={active.capacity}
            value={active.charge}
          />
          <label>
            Movement
            <select
              value={active.mode}
              onChange={(event) =>
                send({
                  action: 'strategy',
                  mode: event.target.value as Strategy,
                })
              }
            >
              {modes.map((mode) => (
                <option key={mode}>{mode}</option>
              ))}
            </select>
          </label>
          <div
            className="sim-pad"
            role="group"
            aria-label="Directional controls"
            aria-describedby="robot-keys"
            onKeyDown={(event) => {
              if (
                event.altKey ||
                event.ctrlKey ||
                event.metaKey ||
                event.shiftKey
              )
                return;
              const direction =
                keys[
                  event.key.length === 1 ? event.key.toLowerCase() : event.key
                ];
              if (!direction) return;
              event.preventDefault();
              send({ action: 'move', direction });
            }}
          >
            {(Object.keys(arrows) as Direction[]).map((direction) => (
              <button
                key={direction}
                type="button"
                aria-label={'Move ' + direction.toLowerCase()}
                onClick={() => send({ action: 'move', direction })}
              >
                {arrows[direction]}
              </button>
            ))}
          </div>
          <small id="robot-keys">
            Focus a direction button to use arrow keys or W, A, S, D.
          </small>
        </div>
      </div>
      <div className="sim-resets">
        <button type="button" onClick={() => send({ action: 'reset' })}>
          Reset R{active.id}
        </button>
        <button
          type="button"
          onClick={() => {
            setKind('Normal');
            send({ action: 'restart' });
          }}
        >
          Restart simulator
        </button>
      </div>
      <div className="sim-label">Execution history · last 50 actions</div>
      <ExperimentOutput
        entries={entries}
        clear={() => send({ action: 'clear' })}
      />
    </section>
  );
}
