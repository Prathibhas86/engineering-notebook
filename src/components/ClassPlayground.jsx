// @ts-check
import { ExperimentOutput, useExperimentOutput } from './ExperimentOutput';
import './class-playground.css';

/** @param {string} name */
function VehicleFn(name) {
  this.name = name;
}
VehicleFn.prototype.describe = function () {
  return this.name;
};

class Vehicle {
  /** @param {string} name */
  constructor(name) {
    this.name = name;
  }
  describe() {
    return this.name;
  }
}

class Controls extends Vehicle {
  /** @param {string} name */
  constructor(name) {
    super(name);
    this.bound = this.describe.bind(this);
  }
  arrow = () => this.name;
}

export default function ClassPlayground() {
  const { entries, clear, log } = useExperimentOutput();
  function compare() {
    clear();
    for (const [label, Model] of /** @type {const} */ ([
      ['Function', VehicleFn],
      ['Class', Vehicle],
    ])) {
      const a = new Model('Tram');
      const b = new Model('Bus');
      log(label + ' · describe()', a.describe());
      log(label + ' · own keys', Object.keys(a).join(', '));
      log(label + ' · shared method', a.describe === b.describe);
      log(
        label + ' · enumerable method',
        Object.getOwnPropertyDescriptor(Model.prototype, 'describe')
          ?.enumerable,
      );
    }
  }
  function detach() {
    clear();
    const vehicle = new Controls('Tram');
    const { describe, bound, arrow } = vehicle;
    try {
      log('Detached method', describe());
    } catch (error) {
      if (!(error instanceof TypeError)) throw error;
      log('Detached method', error.name);
    }
    log('Constructor-bound method', bound());
    log('Arrow field', arrow());
  }
  return (
    <>
      <div
        role="group"
        aria-label="Vehicle experiments"
        className="class-actions"
      >
        <button className="experiment-run" type="button" onClick={compare}>
          Compare instances
        </button>
        <button className="experiment-run" type="button" onClick={detach}>
          Detach callbacks
        </button>
      </div>
      <div className="class-results">
        <ExperimentOutput entries={entries} clear={clear} />
      </div>
    </>
  );
}
