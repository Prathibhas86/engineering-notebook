import { useState } from 'react';
import { compare, servers, timeline } from '../lib/promises';
import { ExperimentOutput } from './ExperimentOutput';
import './promise-lab.css';

const titles = {
  life: 'Promise lifecycle',
  products: 'Product timeline',
  servers: 'Server groups',
  compare: 'Promise combinators',
};
type Mode = keyof typeof titles;
export default function PromiseLab({ mode }: { mode: Mode }) {
  const life = mode === 'life',
    products = mode === 'products',
    grouped = mode === 'servers';
  const defaults = products ? [2, 2, 2, 2] : grouped ? [4, 2, 1, 3] : [3, 1, 2];
  const [delays, setDelays] = useState(defaults);
  const [failed, setFailed] = useState(defaults.map(() => false));
  const [state, setState] = useState('Pending');
  const [visible, show] = useState(true);
  const adopted = state === 'Following';
  const settled = state === 'Fulfilled' || state === 'Rejected';
  function reset() {
    setState('Pending');
    setDelays(defaults);
    setFailed(defaults.map(() => false));
    show(true);
  }
  const entries = life
    ? [
        {
          label: 'Outer promise',
          result: adopted ? 'Resolved · still pending' : state,
        },
      ]
    : products
      ? [true, false].map((seq) => ({
          label: seq ? 'Sequential' : 'Concurrent',
          result:
            Math.max(...timeline(delays, seq).map((job) => job.end)) + ' s',
        }))
      : grouped
        ? servers(delays)
        : compare(delays, failed);
  const scale = products ? delays.reduce((a, b) => a + b, 0) : 6;
  return (
    <section aria-label={titles[mode]} className="promise-lab">
      <strong>{titles[mode]}</strong>
      {life ? (
        <>
          <div className="pl-path" aria-live="polite">
            {['Pending', 'Following', 'Fulfilled', 'Rejected'].map((s) => (
              <span key={s} aria-current={s === state ? 'step' : undefined}>
                {s}
              </span>
            ))}
          </div>
          <div>
            {adopted
              ? 'The outer promise now follows the inner promise. Settle the inner one.'
              : settled
                ? 'Settled. Later attempts cannot change the outcome.'
                : 'Settle directly or resolve with a pending promise.'}
          </div>
          <div className="pl-actions">
            {['Following', 'Fulfilled', 'Rejected'].map((s, i) => (
              <button
                key={s}
                disabled={settled || (adopted && !i)}
                onClick={() => {
                  setState(s);
                  show(true);
                }}
              >
                {i === 0
                  ? 'Adopt promise'
                  : (i === 1 ? 'Fulfill' : 'Reject') +
                    (adopted ? ' inner' : '')}
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <div>
            Simulated seconds ·{' '}
            {products
              ? 'Same scale for both runs'
              : 'Change a delay to recalculate'}
          </div>
          {products && (
            <label>
              <input
                type="checkbox"
                checked={delays[0] === 4}
                onChange={(e) => {
                  setDelays(e.target.checked ? [4, 2, 1, 3] : defaults);
                  show(true);
                }}
              />{' '}
              Stagger product delays
            </label>
          )}
          {!products && (
            <div className="pl-fields">
              {delays.map((d, i) => {
                const id = String.fromCharCode(65 + i);
                return (
                  <div key={id}>
                    <label>
                      {grouped ? 'Group ' + (i < 2 ? '1' : '2') + ' · ' : ''}
                      {id} · {d} s
                      <input
                        type="range"
                        min="1"
                        max="6"
                        value={d}
                        aria-label={id + ' delay in seconds'}
                        onChange={(e) => {
                          setDelays(
                            delays.map((v, k) =>
                              k === i ? Number(e.target.value) : v,
                            ),
                          );
                          show(true);
                        }}
                      />
                    </label>
                    {!grouped && (
                      <label>
                        <input
                          type="checkbox"
                          checked={failed[i]}
                          onChange={() => {
                            setFailed(failed.map((v, k) => (k === i ? !v : v)));
                            show(true);
                          }}
                        />{' '}
                        Reject {id}
                      </label>
                    )}
                  </div>
                );
              })}
            </div>
          )}
          {(products ? [true, false] : [false]).map((seq) => (
            <div key={String(seq)}>
              <strong>{seq ? 'Sequential' : 'Concurrent'}</strong>
              {timeline(delays, seq).map(({ id, start, end }, i) => (
                <div className="pl-row" key={id}>
                  <b>{id}</b>
                  <span aria-hidden="true">
                    <i
                      style={{
                        marginLeft: (start / scale) * 100 + '%',
                        width: ((end - start) / scale) * 100 + '%',
                      }}
                    />
                  </span>
                  {start}–{end} s{failed[i] ? ' ✕' : ''}
                </div>
              ))}
            </div>
          ))}
        </>
      )}
      <button onClick={reset}>Reset</button>
      <ExperimentOutput
        entries={visible ? entries : []}
        clear={() => show(false)}
      />
    </section>
  );
}
