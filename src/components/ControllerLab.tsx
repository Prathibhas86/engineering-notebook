import { useState } from 'react';
import { ExperimentOutput, useExperimentOutput } from './ExperimentOutput';
import './robot-labs.css';

type Trace = ReturnType<typeof useExperimentOutput>['log'];

function createController(trace: Trace) {
  let charge = 2;
  let position = 0;
  const battery = {
    hasPower() {
      trace('battery.hasPower()', charge > 0);
      return charge > 0;
    },
    consume() {
      charge--;
      trace('battery.consume()', charge + ' left');
    },
  };
  const movement = {
    advance() {
      position++;
      trace('movement.advance()', position);
    },
  };
  const status = {
    report(message: string) {
      trace('status.report()', message);
      return { message, position, charge };
    },
  };
  return {
    step() {
      if (!battery.hasPower()) return status.report('Recharge needed');
      movement.advance();
      battery.consume();
      return status.report('Moved');
    },
  };
}

const initial = { message: 'Ready', position: 0, charge: 2 };

export default function ControllerLab() {
  const { entries, clear, log } = useExperimentOutput();
  const [controller, setController] = useState(() => createController(log));
  const [state, setState] = useState(initial);
  return (
    <div className="robot-lab">
      <div className="robot-state">
        <strong>{state.message}</strong>
        <span>Position {state.position}</span>
        <span>Battery {state.charge}/2</span>
      </div>
      <div className="robot-actions">
        <button
          type="button"
          onClick={() => {
            log('controller.step()', 'Start');
            setState(controller.step());
          }}
        >
          Run controller.step()
        </button>
        <button
          type="button"
          onClick={() => {
            setController(createController(log));
            setState(initial);
            log('Reset controller', 'Position 0 · Battery 2/2');
          }}
        >
          Reset controller
        </button>
      </div>
      <ExperimentOutput entries={entries} clear={clear} />
    </div>
  );
}
