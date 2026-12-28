import { useState } from 'react';
import { ExperimentOutput, useExperimentOutput } from './ExperimentOutput';
import './creation.css';

class NormalRobot {
  role = 'NormalRobot';
  constructor(public name: string) {}
  report() {
    return `${this.name} · ${this.role}`;
  }
}
class AggressiveRobot extends NormalRobot {
  override role = 'AggressiveRobot';
}
class DefensiveRobot extends NormalRobot {
  override role = 'DefensiveRobot';
}

const types = new Map([
  ['normal', NormalRobot],
  ['aggressive', AggressiveRobot],
  ['defensive', DefensiveRobot],
]);

function createRobot(type: string, name: string) {
  const Model = types.get(type);
  if (!Model) throw new RangeError('Unknown robot type');
  return new Model(name);
}

export default function RobotFactory() {
  const { entries, clear, log } = useExperimentOutput();
  const [count, setCount] = useState(0);
  return (
    <div className="creation">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const type = String(new FormData(event.currentTarget).get('type'));
          const robot = createRobot(type, `R${count + 1}`);
          setCount(count + 1);
          log(`createRobot("${type}", "${robot.name}")`, robot.report());
        }}
      >
        <label>
          Robot type
          <select name="type">
            <option value="normal">NormalRobot</option>
            <option value="aggressive">AggressiveRobot</option>
            <option value="defensive">DefensiveRobot</option>
          </select>
        </label>
        <button className="experiment-run" type="submit">
          Create robot
        </button>
      </form>
      <ExperimentOutput entries={entries} clear={clear} />
    </div>
  );
}
