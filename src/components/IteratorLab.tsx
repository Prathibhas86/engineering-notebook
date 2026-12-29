import { useState, useRef, useEffect } from 'react';
import { counter } from '../lib/three-yields.js';
import source from '../lib/three-yields.js?raw';
import { compareWork, integers, take, pages } from '../lib/iterators';
import { ExperimentOutput, useExperimentOutput } from './ExperimentOutput';
import './promise-lab.css';
import './event-loop.css';

const lines = source.trim().replace('export ', '').split('\n');
const yields = lines.flatMap((line, i) => (line.includes('yield') ? [i] : []));
function Stepper() {
  const iterator = useRef<ReturnType<typeof counter> | null>(null);
  const [step, setStep] = useState(0);
  const [state, setState] = useState('Created · body has not run');
  const { log, entries, clear } = useExperimentOutput();
  function advance(action: 'next' | 'send' | 'return' | 'throw') {
    const it = (iterator.current ??= counter());
    try {
      const result =
        action === 'return'
          ? it.return(undefined)
          : action === 'throw'
            ? it.throw(new Error('Stopped'))
            : action === 'send'
              ? it.next(5)
              : it.next();
      log(
        action === 'send' ? 'next(5)' : action + '()',
        `{ value: ${result.value}, done: ${result.done} }`,
      );
      setState(
        result.done
          ? 'Completed · no suspended frame'
          : `Suspended at line ${yields[step] + 1} · total = ${result.value}`,
      );
      setStep(result.done ? -1 : step + 1);
    } catch (error) {
      log('throw(Error)', String(error));
      setStep(-1);
      setState('Closed by an uncaught error');
    }
  }
  return (
    <section aria-label="Generator stepper" className="promise-lab">
      <div className="runtime-source">
        <strong>const it = counter()</strong>
        <ol>
          {lines.map((line, i) => (
            <li
              key={i}
              aria-current={
                step > 0 && i === yields[step - 1] ? 'step' : undefined
              }
            >
              <code>{line}</code>
            </li>
          ))}
        </ol>
      </div>
      <strong role="status">{state}</strong>
      <div className="pl-actions">
        <button onClick={() => advance('next')}>next()</button>
        <button disabled={step !== 1} onClick={() => advance('send')}>
          next(5)
        </button>
        <button disabled={step < 0} onClick={() => advance('return')}>
          return()
        </button>
        <button disabled={step < 0} onClick={() => advance('throw')}>
          throw()
        </button>
        <button
          onClick={() => {
            iterator.current = counter();
            setStep(0);
            setState('Created · body has not run');
            clear();
          }}
        >
          Restart
        </button>
      </div>
      <ExperimentOutput entries={entries} clear={clear} />
    </section>
  );
}

function Work() {
  const [count, setCount] = useState(3);
  const [shown, show] = useState(true);
  const work = compareWork(count);
  return (
    <section aria-label="Bounded consumption" className="promise-lab">
      <div className="pl-fields">
        <label>
          Take {count} values
          <input
            type="range"
            min={1}
            max={12}
            aria-label="Values to take"
            value={count}
            onChange={(e) => {
              setCount(+e.target.value);
              show(true);
            }}
          />
        </label>
      </div>
      <strong>Squaring 12 available numbers</strong>
      {[
        ['Eager', work.eager],
        ['Lazy', work.lazy],
      ].map(([name, n]) => (
        <div key={name}>
          <b>
            {name} · {n} multiplications
          </b>
          <div className="pl-row" style={{ gridTemplateColumns: '1fr' }}>
            <span aria-hidden="true">
              <i style={{ width: (Number(n) / 12) * 100 + '%' }} />
            </span>
          </div>
        </div>
      ))}
      <button onClick={() => show(true)}>Show results</button>
      <ExperimentOutput
        entries={
          shown
            ? [
                { label: 'Eager squares', result: work.all.join(', ') },
                { label: 'Lazy squares', result: work.first.join(', ') },
                {
                  label: 'Infinite integers · bounded sample',
                  result: take(integers(), count).join(', '),
                },
              ]
            : []
        }
        clear={() => show(false)}
      />
    </section>
  );
}

function Pagination() {
  const { log, entries, clear } = useExperimentOutput();
  const [busy, setBusy] = useState(false);
  const [count, setCount] = useState(0);
  const [done, setDone] = useState(false);
  const current = useRef<ReturnType<typeof pages> | null>(null);
  useEffect(
    () => () => {
      void current.current?.return(undefined);
      current.current = null;
    },
    [],
  );
  async function next() {
    if (busy || done) return;
    const it = (current.current ??= pages(async (page) => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      return ['Row ' + (page * 2 - 1), 'Row ' + page * 2];
    }));
    setBusy(true);
    const result = await it.next();
    if (current.current !== it) return;
    setBusy(false);
    if (result.done) {
      setDone(true);
      log('Complete', 'done: true · no request');
    } else {
      setCount(count + 1);
      log('Page ' + (count + 1), result.value.join(', '));
    }
  }
  return (
    <section aria-label="Async pagination" className="promise-lab">
      <strong role="status">
        {busy ? 'Loading page ' + (count + 1) : done ? 'Closed' : 'Ready'} ·{' '}
        {count} of 3 pages read
      </strong>
      <div className="pl-actions">
        <button disabled={busy || done} onClick={next}>
          {count === 3 ? 'Check completion' : 'Next page'}
        </button>
        <button
          disabled={busy || done || count === 0}
          onClick={() => {
            void current.current?.return(undefined);
            setDone(true);
            log('return()', 'Closed early');
          }}
        >
          Stop
        </button>
        <button
          onClick={() => {
            void current.current?.return(undefined);
            current.current = null;
            setBusy(false);
            setDone(false);
            setCount(0);
            clear();
          }}
        >
          Restart
        </button>
      </div>
      <ExperimentOutput entries={entries} clear={clear} />
    </section>
  );
}

export default function IteratorLab({
  mode,
}: {
  mode: 'step' | 'work' | 'pages';
}) {
  return mode === 'step' ? (
    <Stepper />
  ) : mode === 'work' ? (
    <Work />
  ) : (
    <Pagination />
  );
}
