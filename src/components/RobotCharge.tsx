import { useState } from 'react';
import { ExperimentOutput, useExperimentOutput } from './ExperimentOutput';

class Robot {
  static maxCharge = 100;
  #charge = 0;
  get charge() {
    return this.#charge;
  }
  set charge(value: number) {
    if (!Number.isFinite(value)) throw new TypeError('Expected a number');
    this.#charge = Math.max(0, Math.min(value, Robot.maxCharge));
  }
}
class Rover extends Robot {
  report() {
    return this.charge + '%';
  }
}
export default function RobotCharge() {
  const [rover] = useState(() => new Rover());
  const { entries, log, clear } = useExperimentOutput();
  return (
    <>
      <form
        className="class-actions"
        onSubmit={(event) => {
          event.preventDefault();
          const value = Number(new FormData(event.currentTarget).get('charge'));
          rover.charge = value;
          log(`rover.charge = ${value}`, rover.report());
        }}
      >
        <label>
          Requested charge (%){' '}
          <input
            type="number"
            step="any"
            name="charge"
            defaultValue={120}
            required
          />
        </label>
        <button type="submit" className="experiment-run">
          Set charge
        </button>
      </form>
      <ExperimentOutput entries={entries} clear={clear} />
    </>
  );
}
