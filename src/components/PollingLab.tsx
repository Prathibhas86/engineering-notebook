import { useState, useEffect, useRef } from 'react';
import { ExperimentOutput } from './ExperimentOutput';
import { schedule, mockRows, retryPlan, type Outcome } from '../lib/polling';
import './promise-lab.css';
import './polling-lab.css';

function useLog() {
  const [entries, set] = useState<{ label: string; result: string }[]>([]);
  function log(label: string, result: string) {
    set((old) => [...old.slice(-15), { label, result }]);
  }
  function clear() {
    set([]);
  }
  return {
    log,
    clear,
    output: <ExperimentOutput entries={entries} clear={clear} />,
  };
}
function Slider({
  label,
  value,
  max,
  set,
  disabled = false,
  min = 1,
  unit = 's',
}: {
  label: string;
  value: number;
  max: number;
  set: (n: number) => void;
  disabled?: boolean;
  min?: number;
  unit?: string;
}) {
  return (
    <label>
      {label} · {value} {unit}
      <input
        type="range"
        aria-label={label}
        aria-valuetext={value + ' ' + unit}
        min={min}
        max={max}
        value={value}
        disabled={disabled}
        onChange={(e) => set(+e.target.value)}
      />
    </label>
  );
}
function Bar({ left = 0, width }: { left?: number; width: number }) {
  return (
    <span aria-hidden="true">
      <i style={{ marginLeft: left * 100 + '%', width: width * 100 + '%' }} />
    </span>
  );
}
function Poll() {
  const [gap, setGap] = useState(2),
    [duration, setDuration] = useState(3);
  const [time, tick] = useState(-1),
    [stop, halt] = useState<number | null>(null);
  const [listening, listen] = useState(true);
  const { log, clear, output } = useLog();
  const rows = schedule(gap, duration);
  const scale = rows[7].end;
  const launched = rows.filter((r) => r.start <= (stop ?? time));
  const active = launched.filter((r) => r.end > time);
  const running =
    time >= 0 && (stop === null ? time < scale : active.length > 0);
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => {
      const next = time + 1;
      tick(next);
      if (listening)
        for (const r of launched)
          if (r.end === next)
            log(next + ' s', r.kind + ' #' + r.id + ' received');
    }, 500);
    return () => clearTimeout(timer);
  }, [running, time, stop, listening, gap, duration]);
  function reset() {
    halt(null);
    tick(-1);
    listen(true);
    clear();
  }
  return (
    <section className="promise-lab poll" aria-label="Polling timeline">
      <strong>Four requests per loop · simulated seconds</strong>
      <div className="pl-fields">
        <Slider
          label="Poll gap"
          max={5}
          value={gap}
          disabled={running}
          set={(n) => {
            reset();
            setGap(n);
          }}
        />
        <Slider
          label="Duration"
          max={6}
          value={duration}
          disabled={running}
          set={(n) => {
            reset();
            setDuration(n);
          }}
        />
      </div>
      <div className="pl-actions">
        <button
          disabled={running}
          onClick={() => {
            reset();
            tick(0);
          }}
        >
          Start
        </button>
        <button
          disabled={!running || stop !== null}
          onClick={() => {
            halt(time);
            log(time + ' s', 'No more starts');
          }}
        >
          Stop
        </button>
        <button
          disabled={!running || !listening}
          onClick={() => {
            listen(false);
            log(time + ' s', 'Unsubscribed');
          }}
        >
          Unsubscribe
        </button>
        <button onClick={reset}>Reset</button>
      </div>
      <div>
        {time < 0
          ? 'Preview'
          : (running ? (stop === null ? 'Running' : 'Draining') : 'Finished') +
            ' · ' +
            time +
            ' s'}{' '}
        · {active.length} in flight ·{' '}
        {listening ? 'Subscribed' : 'Unsubscribed'}
      </div>
      {['Interval', 'Timeout'].map((kind) => (
        <div key={kind}>
          <strong>
            {kind === 'Interval' ? 'setInterval' : 'Recursive setTimeout'}
          </strong>
          {rows
            .filter((r) => r.kind === kind)
            .map((r) => (
              <div key={r.id} className="pl-row">
                <b>{r.id}</b>
                <Bar left={r.start / scale} width={duration / scale} />
                <span className="poll-time">
                  {r.start}–{r.end} s
                </span>
                <small>
                  {active.includes(r)
                    ? 'Active'
                    : launched.includes(r)
                      ? 'Done'
                      : stop === null
                        ? 'Planned'
                        : 'Skipped'}
                </small>
              </div>
            ))}
        </div>
      ))}
      {output}
    </section>
  );
}

function Requests() {
  const [delay, setDelay] = useState(2),
    [outcome, choose] = useState<Outcome>('Success');
  const [status, setStatus] = useState('Idle');
  const controller = useRef<AbortController | null>(null);
  const { log, clear, output } = useLog();
  const busy = status === 'Loading';
  useEffect(
    () => () => {
      controller.current?.abort();
      controller.current = null;
    },
    [],
  );
  async function run(race: boolean) {
    const current = new AbortController();
    controller.current = current;
    setStatus('Loading');
    clear();
    try {
      if (race) {
        let latest = 0;
        let naive = '',
          guarded = '';
        async function search(name: string, ms: number) {
          const id = ++latest;
          await mockRows(ms, 'Success', current.signal);
          naive = name;
          if (id === latest) guarded = name;
          log(
            name + ' arrived',
            'Unguarded: ' + naive + ' · Latest: ' + guarded,
          );
        }
        await Promise.all([search('Old', 2000), search('New', 500)]);
      } else {
        const value = await mockRows(delay * 1000, outcome, current.signal);
        log('Success', value);
      }
      setStatus('Success');
    } catch (error) {
      if (controller.current !== current) return;
      const state = current.signal.aborted ? 'Cancelled' : 'Error';
      setStatus(state);
      log(state, error instanceof Error ? error.message : String(error));
    } finally {
      if (controller.current === current) controller.current = null;
    }
  }
  return (
    <section className="promise-lab poll" aria-label="Request simulator">
      <strong>Mock grid request</strong>
      <div className="pl-fields">
        <Slider
          label="Latency"
          value={delay}
          max={5}
          set={setDelay}
          disabled={busy}
        />
        <label>
          Response
          <select
            disabled={busy}
            value={outcome}
            onChange={(e) => choose(e.target.value as Outcome)}
          >
            {['Success', 'HTTP 404', 'HTTP 503', 'Network failure'].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="pl-actions">
        <button disabled={busy} onClick={() => run(false)}>
          Send request
        </button>
        <button disabled={busy} onClick={() => run(true)}>
          Run race
        </button>
        <button disabled={!busy} onClick={() => controller.current?.abort()}>
          Cancel
        </button>
      </div>
      <div role="status">{status}</div>
      {output}
    </section>
  );
}

function Retry() {
  const [base, setBase] = useState(1),
    [failures, setFailures] = useState(3);
  const rows = retryPlan(base * 1000, failures);
  const { log, clear, output } = useLog();
  return (
    <section className="promise-lab poll" aria-label="Retry planner">
      <strong>Retry a simulated GET · up to four retries</strong>
      <div className="pl-fields">
        <Slider
          label="Base delay"
          max={4}
          value={base}
          set={(n) => {
            clear();
            setBase(n);
          }}
        />
        <Slider
          label="Initial 503 responses"
          min={0}
          max={5}
          unit=""
          value={failures}
          set={(n) => {
            clear();
            setFailures(n);
          }}
        />
      </div>
      <div>Wait / ceiling in milliseconds</div>
      {rows.map(({ cap, wait }, i) => (
        <div className="pl-row retry-row" key={i}>
          <b>{i + 1}</b>
          <Bar width={wait / 8000} />
          <small>
            {wait} / {cap}
          </small>
        </div>
      ))}
      <button
        onClick={() => {
          clear();
          rows.forEach(({ wait }, i) =>
            log('Attempt ' + (i + 1), '503 · wait ' + wait + ' ms'),
          );
          log(
            'Attempt ' + (rows.length + 1),
            failures > 4 ? '503 · limit reached' : '200 · success',
          );
        }}
      >
        Trace attempts
      </button>
      {output}
    </section>
  );
}
export default function PollingLab({
  mode,
}: {
  mode: 'poll' | 'requests' | 'retry';
}) {
  return mode === 'poll' ? (
    <Poll />
  ) : mode === 'requests' ? (
    <Requests />
  ) : (
    <Retry />
  );
}
