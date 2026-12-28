import { useState } from 'react';
import { ExperimentOutput, useExperimentOutput } from './ExperimentOutput';
import './creation.css';

class Animal {
  constructor(
    public name: string,
    public tags: string[],
  ) {}
  clone(name: string) {
    return new Animal(name, [...this.tags]);
  }
}

function compare(name: string, tag: string) {
  const original = new Animal('Pip', ['tame']);
  const delegated: Animal = Object.create(original);
  const shallow = { ...original };
  const independent = original.clone(name);
  delegated.name = name;
  shallow.name = name;
  delegated.tags.push(tag);
  return [
    ['Original', original],
    ['Object.create', delegated],
    ['Spread', shallow],
    ['clone()', independent],
  ] as const;
}

export default function AnimalCopies() {
  const { entries, clear, log } = useExperimentOutput();
  const [rows, setRows] = useState<ReturnType<typeof compare>>();
  return (
    <div className="creation">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const name = String(data.get('name')).trim() || 'Milo';
          const tag = String(data.get('tag')).trim() || 'playful';
          const result = compare(name, tag);
          setRows(result);
          clear();
          for (const [label, animal] of result)
            log(label, `${animal.name} · ${animal.tags.join(', ')}`);
        }}
      >
        <label>
          New name
          <input name="name" defaultValue="Milo" maxLength={24} />
        </label>
        <label>
          Tag to add
          <input name="tag" defaultValue="playful" maxLength={24} />
        </label>
        <button className="experiment-run" type="submit">
          Create and tag
        </button>
      </form>
      {rows && (
        <div className="animal-grid">
          {rows.map(([label, animal]) => (
            <div key={label}>
              <strong>{label}</strong>
              <span>
                {animal.name} · {animal.tags.join(', ')}
              </span>
              <small>
                {Object.hasOwn(animal, 'tags') ? 'Own' : 'Inherited'} tags ·{' '}
                {label === 'Original'
                  ? 'source array'
                  : animal.tags === rows[0][1].tags
                    ? 'shared array'
                    : 'separate array'}
              </small>
            </div>
          ))}
        </div>
      )}
      <ExperimentOutput entries={entries} clear={clear} />
    </div>
  );
}
