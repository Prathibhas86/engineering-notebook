export const size = 7;
export const fleetLimit = 6;
export const directions = {
  Up: [0, -1],
  Left: [-1, 0],
  Right: [1, 0],
  Down: [0, 1],
} as const;
export type Direction = keyof typeof directions;
type Point = { x: number; y: number };

const strategies = {
  Walk: () => 1,
  Dash: (charge: number) => Math.min(2, charge),
};
export type Strategy = keyof typeof strategies;
export const modes = Object.keys(strategies) as Strategy[];
const presets = {
  Normal: { capacity: 6, mode: 'Walk' },
  Aggressive: { capacity: 8, mode: 'Dash' },
  Defensive: { capacity: 10, mode: 'Walk' },
} as const;
export type Kind = keyof typeof presets;
export const kinds = Object.keys(presets) as Kind[];

class Configuration {
  readonly kind: Kind;
  readonly capacity: number;
  mode: Strategy;
  constructor(kind: Kind, capacity: number, mode: Strategy) {
    this.kind = kind;
    this.capacity = capacity;
    this.mode = mode;
  }
  clone() {
    return new Configuration(this.kind, this.capacity, this.mode);
  }
}

function createConfig(kind: Kind) {
  const { capacity, mode } = presets[kind];
  return new Configuration(kind, capacity, mode);
}

class Battery {
  #charge: number;
  constructor(capacity: number) {
    this.#charge = capacity;
  }
  get charge() {
    return this.#charge;
  }
  spend(cells: number) {
    if (cells < 0 || cells > this.#charge)
      throw new RangeError('Invalid battery cost');
    this.#charge -= cells;
  }
}

class Robot {
  readonly id: number;
  config: Configuration;
  battery: Battery;
  position: Point;
  status = 'Ready';
  constructor(id: number, config: Configuration, position: Point) {
    this.id = id;
    this.config = config;
    this.position = position;
    this.battery = new Battery(config.capacity);
  }
  snapshot() {
    return {
      id: this.id,
      ...this.position,
      kind: this.config.kind,
      mode: this.config.mode,
      capacity: this.config.capacity,
      charge: this.battery.charge,
      status: this.status,
    };
  }
}

const inside = ({ x, y }: Point) => x >= 0 && x < size && y >= 0 && y < size;
const docks: Point[] = [
  { x: 3, y: 3 },
  { x: 1, y: 1 },
  { x: 5, y: 5 },
  { x: 5, y: 1 },
  { x: 1, y: 5 },
  { x: 3, y: 1 },
];
export type Command =
  | { action: 'create'; kind: Kind }
  | { action: 'select'; id: number }
  | { action: 'strategy'; mode: Strategy }
  | { action: 'move'; direction: Direction }
  | { action: 'clone' | 'reset' | 'restart' | 'clear' };

export class Simulator {
  #robots: Robot[] = [];
  #active = 0;
  #entries: { label: string; result: string }[] = [];
  constructor() {
    this.#start();
  }
  #start() {
    this.#robots = [new Robot(1, createConfig('Normal'), { ...docks[0] })];
    this.#active = 0;
    this.#entries = [];
    this.#record('Simple Factory → Robot', 'Normal · ready');
  }
  #record(path: string, result: string) {
    this.#entries.push({
      label: 'R' + (this.#active + 1) + ' · ' + path,
      result,
    });
    if (this.#entries.length > 50) this.#entries.shift();
  }
  #occupied(point: Point, except?: Robot) {
    return this.#robots.some(
      (r) =>
        r !== except && r.position.x === point.x && r.position.y === point.y,
    );
  }
  #dock(except?: Robot) {
    // At most five other robots can occupy the six starting cells.
    const point = docks.find((p) => !this.#occupied(p, except));
    if (!point) throw new Error('No free starting cell');
    return { ...point };
  }
  #move(robot: Robot, direction: Direction) {
    const { battery, config } = robot;
    const trace = ['Facade', 'Battery'];
    const finish = (status: string) => {
      robot.status = status;
      this.#record(
        [...trace, 'Status'].join(' → '),
        direction +
          ' · ' +
          status +
          ' · (' +
          robot.position.x +
          ', ' +
          robot.position.y +
          ') · ' +
          battery.charge +
          ' left',
      );
    };
    if (!battery.charge) return finish('Exhausted');
    const distance = strategies[config.mode](battery.charge);
    trace.push('Strategy: ' + config.mode, 'Grid');
    const [dx, dy] = directions[direction];
    let moved = 0;
    let blocked = '';
    for (let i = 0; i < distance; i++) {
      const next = { x: robot.position.x + dx, y: robot.position.y + dy };
      if (!inside(next)) {
        blocked = 'Edge';
        break;
      }
      if (this.#occupied(next)) {
        blocked = 'Occupied';
        break;
      }
      robot.position = next;
      moved++;
    }
    if (moved) {
      battery.spend(moved);
      trace.push('Battery −' + moved);
    }
    finish(!battery.charge ? 'Exhausted' : blocked || 'Moved');
  }

  snapshot() {
    return {
      robots: this.#robots.map((r) => r.snapshot()),
      active: this.#robots[this.#active].snapshot(),
      entries: this.#entries.map((entry) => ({ ...entry })),
    };
  }

  dispatch(command: Command) {
    const robot = this.#robots[this.#active];
    switch (command.action) {
      case 'move':
        this.#move(robot, command.direction);
        break;
      case 'strategy':
        robot.config.mode = command.mode;
        this.#record('Strategy', command.mode + ' · position and charge kept');
        break;
      case 'select': {
        const index = this.#robots.findIndex((r) => r.id === command.id);
        if (index < 0) throw new RangeError('Unknown robot');
        this.#active = index;
        this.#record('Fleet', 'Selected');
        break;
      }
      case 'create':
      case 'clone': {
        if (this.#robots.length >= fleetLimit) {
          this.#record('Fleet', 'Fleet full');
          break;
        }
        const config =
          command.action === 'create'
            ? createConfig(command.kind)
            : robot.config.clone();
        const next = new Robot(this.#robots.length + 1, config, this.#dock());
        this.#active = this.#robots.push(next) - 1;
        this.#record(
          command.action === 'clone'
            ? 'Prototype · R' + robot.id + ' → Robot'
            : 'Simple Factory → Robot',
          config.kind + ' · ' + config.mode + ' · full battery',
        );
        break;
      }
      case 'reset':
        this.#robots[this.#active] = new Robot(
          robot.id,
          robot.config,
          this.#dock(robot),
        );
        this.#record('Reset', 'Position and charge restored');
        break;
      case 'restart':
        this.#start();
        break;
      case 'clear':
        this.#entries = [];
        break;
    }
    return this.snapshot();
  }
}
