import { useState } from 'react';
import { ExperimentOutput, useExperimentOutput } from './ExperimentOutput';
import './robot-labs.css';

type Move = (position: number, target: number) => number;
const moves: Record<string, Move> = {
  walk: (x, target) => Math.min(x + 1, target),
  sprint: (x, target) => Math.min(x + 3, target),
  hold: (x) => x,
};

function conditional(mode: string, x: number, target: number) {
  if (mode === 'walk') return Math.min(x + 1, target);
  if (mode === 'sprint') return Math.min(x + 3, target);
  if (mode === 'hold') return x;
  throw new RangeError('Unknown mode');
}

class Robot {
  position = 0;
  constructor(public movement: Move) {}
  step(target: number) {
    this.position = this.movement(this.position, target);
    return this.position;
  }
}

const target = 8;
export default function MovementLab() {
  const [robot] = useState(() => new Robot(moves.walk));
  const [mode, setMode] = useState('walk');
  const [position, setPosition] = useState(0);
  const { entries, log, clear } = useExperimentOutput();
  function step() {
    const start = robot.position;
    const expected = conditional(mode, start, target);
    const actual = robot.step(target);
    setPosition(actual);
    log(
      `${mode} from ${start}`,
      `Conditional: ${expected} · Strategy: ${actual}`,
    );
  }
  return (
    <div className="robot-lab">
      <div className="robot-state">
        <strong>Robot A</strong>
        <span>
          Position {position} of {target}
        </span>
      </div>
      <div className="robot-track" aria-hidden="true">
        {Array.from({ length: target + 1 }, (_, i) => (
          <span key={i} data-current={position === i}>
            {i}
          </span>
        ))}
      </div>
      <div className="robot-actions">
        <label>
          Movement
          <select
            value={mode}
            onChange={(e) => {
              const next = e.target.value;
              robot.movement = moves[next];
              setMode(next);
              log('Robot A · ' + next, `Position ${robot.position}`);
            }}
          >
            <option value="walk">Walk (+1)</option>
            <option value="sprint">Sprint (+3)</option>
            <option value="hold">Hold (0)</option>
          </select>
        </label>
        <button type="button" onClick={step}>
          Step
        </button>
        <button
          type="button"
          onClick={() => {
            robot.position = 0;
            setPosition(0);
            log('Reset position', 0);
          }}
        >
          Reset position
        </button>
      </div>
      <ExperimentOutput entries={entries} clear={clear} />
    </div>
  );
}
