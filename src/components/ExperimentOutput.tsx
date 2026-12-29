import { useState, useRef, useEffect } from 'react';
import './experiment-output.css';

type Entry = { label: string; result: string };

export function useExperimentOutput() {
  const [entries, setEntries] = useState<Entry[]>([]);
  function log(label: string, value: unknown) {
    console.log(label, value);
    const result = String(value);
    setEntries((previous) => [...previous, { label, result }]);
  }
  return { log, entries, clear: () => setEntries([]) };
}

export function ExperimentOutput({
  entries,
  clear,
  title = 'Output',
}: Pick<ReturnType<typeof useExperimentOutput>, 'entries' | 'clear'> & {
  title?: string;
}) {
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = panel.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [entries]);
  return (
    <div className="experiment">
      <div className="experiment-heading">
        <strong>{title}</strong>
        <button type="button" onClick={clear} aria-disabled={!entries.length}>
          Clear output
        </button>
      </div>
      <div
        ref={panel}
        className="experiment-log"
        role="log"
        aria-label="Experiment results"
        tabIndex={0}
      >
        {entries.length === 0 && (
          <span>Use the controls above to see each result here.</span>
        )}
        {entries.map(({ label, result }, index) => (
          <div key={index}>
            <code>{label}</code>
            <strong>{result}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}
