import { useEffect, useMemo, useState } from 'react';
import {
  advance,
  buildTrace,
  experiments,
  type Player,
} from '../lib/event-loop';
import { ExperimentOutput } from './ExperimentOutput';
import './event-loop.css';

function WorkList({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="runtime-list">
      <strong>{title}</strong>
      {items.length ? (
        <ol>
          {items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ol>
      ) : (
        <span>Empty</span>
      )}
    </div>
  );
}

function TracePlayer({
  experiment,
}: {
  experiment: (typeof experiments)[number];
}) {
  const frames = useMemo(() => buildTrace(experiment), [experiment]);
  const last = frames.length - 1;
  const [{ index, playing }, setPlayer] = useState<Player>({
    index: 0,
    playing: false,
  });
  const [cleared, setCleared] = useState(0);
  const frame = frames[index];
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(
      () => setPlayer((state) => advance(state, 'tick', last)),
      1800,
    );
    return () => window.clearTimeout(timer);
  }, [playing, index, last]);
  function command(action: 'step' | 'play' | 'pause' | 'reset') {
    if (action === 'reset' || (action === 'play' && index === last))
      setCleared(0);
    setPlayer((state) => advance(state, action, last));
  }
  return (
    <>
      <div className="runtime-buttons">
        <button
          type="button"
          disabled={index === last}
          onClick={() => command('step')}
        >
          Step
        </button>
        <button
          type="button"
          disabled={playing}
          onClick={() => command('play')}
        >
          {index === last ? 'Replay' : 'Play'}
        </button>
        <button
          type="button"
          disabled={!playing}
          onClick={() => command('pause')}
        >
          Pause
        </button>
        <button type="button" onClick={() => command('reset')}>
          Reset
        </button>
      </div>
      <div role="status" aria-atomic="true" className="runtime-status">
        <strong>
          Step {index} of {last}
          {frame.line !== null && ` · Line ${frame.line}`}
          {playing && ' · Playing'}
        </strong>
        <div>{frame.explanation}</div>
      </div>
      <div className="runtime-panels">
        <div className="runtime-source">
          <strong>JavaScript</strong>
          <ol>
            {experiment.source.split('\n').map((line, i) => (
              <li
                key={i}
                aria-current={frame.line === i + 1 ? 'step' : undefined}
              >
                <code>{line}</code>
              </li>
            ))}
          </ol>
        </div>
        <div className="runtime-work">
          <WorkList title="Call stack · top first" items={frame.stack} />
          <WorkList title="Browser APIs · timers" items={frame.timers} />
          <WorkList title="Task queue" items={frame.tasks} />
          <WorkList title="Microtask queue" items={frame.microtasks} />
        </div>
      </div>
      <ExperimentOutput
        entries={frame.output.slice(cleared)}
        clear={() => setCleared(frame.output.length)}
        title="Console output"
      />
    </>
  );
}

export default function EventLoopSimulator() {
  const [selected, setSelected] = useState(3);
  return (
    <section className="runtime" aria-label="Event loop simulator">
      <label>
        Experiment
        <select
          value={selected}
          onChange={(event) => setSelected(Number(event.target.value))}
        >
          {experiments.map(({ title }, i) => (
            <option key={title} value={i}>
              {title}
            </option>
          ))}
        </select>
      </label>
      <TracePlayer key={selected} experiment={experiments[selected]} />
    </section>
  );
}
