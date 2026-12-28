import { useState } from 'react';
import './counter.css';

function createCounter() {
  let privateCounter = 0;
  function changeBy(val: number) {
    privateCounter += val;
  }
  return {
    increment: () => changeBy(1),
    decrement: () => changeBy(-1),
    value: () => privateCounter,
  };
}

function Counter({ name }: { name: string }) {
  const [counter, setCounter] = useState(createCounter);
  const [value, setValue] = useState(0);
  function act(action: 'increment' | 'decrement' | 'reset') {
    if (action === 'reset') {
      setCounter(createCounter());
      setValue(0);
    } else {
      counter[action]();
      setValue(counter.value());
    }
  }
  return (
    <fieldset>
      <legend>Counter {name}</legend>
      <output aria-live="polite" aria-atomic="true">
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
  return (
    <div className="counters">
      <Counter name="A" />
      <Counter name="B" />
    </div>
  );
}
