import { useState } from 'react';
import { ExperimentOutput, useExperimentOutput } from './ExperimentOutput';
import './prototype.css';

type Settings = { color?: string };
function createNote(
  defaults: Settings = { color: 'blue' },
  own: Settings = {},
): Settings {
  return Object.assign(Object.create(defaults), own);
}

export default function PrototypePlayground() {
  const [note, setNote] = useState(createNote);
  const { entries, log, clear } = useExperimentOutput();
  const defaults: Settings = Object.getPrototypeOf(note);
  const steps = [
    ['note', note],
    ['defaults', defaults],
    ['Object.prototype', Object.prototype],
  ] as const;
  const found = steps.findIndex(([, object]) => Object.hasOwn(object, 'color'));
  function change(action: 'add' | 'override' | 'delete' | 'remove' | 'reset') {
    const parent = { ...defaults };
    const next = action === 'reset' ? createNote() : createNote(parent, note);
    switch (action) {
      case 'add':
        parent.color = parent.color === 'blue' ? 'green' : 'blue';
        break;
      case 'override':
        next.color = 'red';
        break;
      case 'delete':
        delete next.color;
        break;
      case 'remove':
        delete parent.color;
        break;
    }
    const labels = {
      add: `defaults.color = "${parent.color}"`,
      override: 'note.color = "red"',
      delete: 'delete note.color',
      remove: 'delete defaults.color',
      reset: 'Reset chain',
    };
    setNote(next);
    log(labels[action], `note.color → ${next.color}`);
  }
  return (
    <>
      <figure className="lookup">
        <figcaption>
          Reading <code>note.color</code>
        </figcaption>
        <ol>
          {steps.map(([name, object], index) => (
            <li key={name} data-found={index === found}>
              <code>{name}</code>
              <span>
                {Object.hasOwn(object, 'color')
                  ? `color: "${(object as Settings).color}"`
                  : 'No own color'}
              </span>
              <strong>
                {index === found
                  ? 'Found here'
                  : found === -1 || index < found
                    ? 'Keep looking'
                    : 'Skipped'}
              </strong>
            </li>
          ))}
          <li data-found={found === -1}>
            <code>null</code>
            <span>End of chain</span>
            <strong>{found === -1 ? 'No match' : 'Skipped'}</strong>
          </li>
        </ol>
        <div className="lookup-value">
          <code>note.color → {String(note.color)}</code>
        </div>
        <div role="group" aria-label="Change the prototype chain">
          <button type="button" onClick={() => change('override')}>
            Set note to red
          </button>
          <button type="button" onClick={() => change('delete')}>
            Delete note color
          </button>
          <button type="button" onClick={() => change('add')}>
            {defaults.color ? 'Change' : 'Add'} default to{' '}
            {defaults.color === 'blue' ? 'green' : 'blue'}
          </button>
          <button type="button" onClick={() => change('remove')}>
            Delete default
          </button>
          <button type="button" onClick={() => change('reset')}>
            Reset chain
          </button>
        </div>
      </figure>
      <ExperimentOutput entries={entries} clear={clear} />
    </>
  );
}
