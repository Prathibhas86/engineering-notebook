import { useState } from 'react';
import './counter.css';
import { ExperimentOutput, useExperimentOutput } from './ExperimentOutput';

function createCounter() {
  let privateCounter = 0;
  function changeBy(val: number) {
    privateCounter += val;
  }
  return {
    increment: function () {
      changeBy(1);
    },
    decrement: function () {
      changeBy(-1);
    },
    value: function () {
      return privateCounter;
    },
  };
}

function Counter({
  name,
  log,
}: {
  name: string;
  log: ReturnType<typeof useExperimentOutput>['log'];
}) {
  const [counter, setCounter] = useState(createCounter);
  const [value, setValue] = useState(0);
  function act(action: 'increment' | 'decrement' | 'reset') {
    const current = action === 'reset' ? createCounter() : counter;
    if (action === 'reset') setCounter(current);
    else current[action]();
    const result = current.value();
    setValue(result);
    log(`Counter ${name} · ${action}`, result);
  }
  return (
    <fieldset>
      <legend>Counter {name}</legend>
      <output aria-live="off">
        Counter {name}: {value}
      </output>
      <div>
        <button type="button" onClick={() => act('decrement')}>
          Decrement
        </button>
        <button type="button" onClick={() => act('increment')}>
          Increment
        </button>
        <button type="button" onClick={() => act('reset')}>
          Reset
        </button>
      </div>
    </fieldset>
  );
}

export default function CounterPlayground() {
  const { log, entries, clear } = useExperimentOutput();
  return (
    <>
      <div className="counters">
        <Counter log={log} name="A" />
        <Counter log={log} name="B" />
      </div>
      <ExperimentOutput entries={entries} clear={clear} />
    </>
  );
}
