// The source is display text. Only the operations below can change a trace.
type Job = { name: string; line: number; body: Operation[] };
type Operation =
  | { kind: 'log'; line: number; value: string }
  | { kind: 'call' | 'timer' | 'micro'; job: Job; why: string }
  | { kind: 'ready' }
  | { kind: 'await'; job: Job };
type Experiment = { title: string; source: string; script: Operation[] };
export type Frame = {
  line: number | null;
  explanation: string;
  stack: string[];
  timers: string[];
  tasks: string[];
  microtasks: string[];
  output: { label: string; result: string }[];
};
const print = (line: number, value: string): Operation => ({
  kind: 'log',
  line,
  value,
});
const call = (line: number, name: string, body: Operation[]): Operation => ({
  kind: 'call',
  job: { line, name, body },
  why: `Call ${name}. Its caller waits on the stack.`,
});
const micro = (
  line: number,
  name: string,
  body: Operation[],
  why: string,
): Operation => ({ kind: 'micro', job: { line, name, body }, why });
const timer = (line: number): Operation => ({
  kind: 'timer',
  job: { line, name: 'Timer', body: [print(line, 'timer')] },
  why: 'Register a zero-delay timer with the browser. Its callback cannot interrupt this script.',
});
const ready: Operation = { kind: 'ready' };

export const experiments: Experiment[] = [
  {
    title: 'Synchronous execution',
    source: `function greet() {
  console.log('hello');
}
greet();
console.log('done');`,
    script: [call(4, 'greet', [print(2, 'hello')]), print(5, 'done')],
  },
  {
    title: 'Nested function calls',
    source: `function inner() {
  console.log('inside');
}
function outer() {
  console.log('enter');
  inner();
  console.log('leave');
}
outer();`,
    script: [
      call(9, 'outer', [
        print(5, 'enter'),
        call(6, 'inner', [print(2, 'inside')]),
        print(7, 'leave'),
      ]),
    ],
  },
  {
    title: 'Zero-delay timer',
    source: `console.log('start');
setTimeout(() => console.log('timer'), 0);
console.log('end');`,
    script: [print(1, 'start'), timer(2), ready, print(3, 'end')],
  },
  {
    title: 'Promise versus timer',
    source: `console.log('start');
setTimeout(() => console.log('timer'), 0);
Promise.resolve().then(() => {
  console.log('promise');
});
console.log('end');`,
    script: [
      print(1, 'start'),
      timer(2),
      ready,
      micro(
        3,
        'Promise reaction',
        [print(4, 'promise')],
        'The promise is fulfilled. Queue its then callback as a microtask.',
      ),
      print(6, 'end'),
    ],
  },
  {
    title: 'Nested microtasks',
    source: `queueMicrotask(() => {
  console.log('A');
  queueMicrotask(() => console.log('C'));
});
queueMicrotask(() => console.log('B'));
console.log('script');`,
    script: [
      micro(
        1,
        'A',
        [
          print(2, 'A'),
          micro(
            3,
            'C',
            [print(3, 'C')],
            'A adds C to the tail. B is already waiting, so B goes first.',
          ),
        ],
        'Queue A. Its body has not run yet.',
      ),
      micro(
        5,
        'B',
        [print(5, 'B')],
        'Queue B after A. C has not been scheduled yet.',
      ),
      print(6, 'script'),
    ],
  },
  {
    title: 'Async/await ordering',
    source: `async function load() {
  console.log('before');
  await Promise.resolve();
  console.log('resumed');
}
load();
console.log('caller');`,
    script: [
      call(6, 'load', [
        print(2, 'before'),
        {
          kind: 'await',
          job: { line: 3, name: 'Resume load', body: [print(4, 'resumed')] },
        },
      ]),
      print(7, 'caller'),
    ],
  },
];

export function buildTrace(example: Experiment): Frame[] {
  const frames: Frame[] = [];
  const stack: string[] = [];
  const timers: Job[] = [];
  const tasks: Job[] = [];
  const microtasks: Job[] = [];
  const output: Frame['output'] = [];
  const names = (jobs: Job[]) => jobs.map((job) => job.name);
  function record(line: number | null, explanation: string) {
    frames.push({
      line,
      explanation,
      stack: [...stack].reverse(),
      timers: names(timers),
      tasks: names(tasks),
      microtasks: names(microtasks),
      output: [...output],
    });
  }
  function run(job: Job, why: string) {
    stack.push(job.name);
    record(job.line, why);
    for (const op of job.body) {
      switch (op.kind) {
        case 'log':
          output.push({ label: 'Line ' + op.line, result: op.value });
          record(op.line, `Write “${op.value}” to the console.`);
          break;
        case 'call':
          run(op.job, op.why);
          break;
        case 'timer':
          timers.push(op.job);
          record(op.job.line, op.why);
          break;
        case 'ready': {
          const pending = timers.shift();
          if (!pending) throw new Error('No timer registered');
          tasks.push(pending);
          record(
            null,
            'In this trace the timer becomes eligible now. The browser queues its task while the script is still running.',
          );
          break;
        }
        case 'micro':
          microtasks.push(op.job);
          record(op.job.line, op.why);
          break;
        case 'await':
          stack.pop();
          microtasks.push(op.job);
          record(
            op.job.line,
            'Suspend load and return control to the caller. The fulfilled promise queues a microtask to resume load.',
          );
          return;
      }
    }
    stack.pop();
    record(
      null,
      stack.length
        ? `${job.name} returns. Continue in ${stack[stack.length - 1]}.`
        : `${job.name} finishes. The stack is empty.`,
    );
  }
  record(
    null,
    'Predict the output, then step through the script. The top frame executes first.',
  );
  run(
    { line: 1, name: 'Script', body: example.script },
    'Start a classic browser script in its global execution context.',
  );
  while (true) {
    record(
      null,
      'Microtask checkpoint. Drain pending microtasks, including any they add.',
    );
    while (microtasks.length) {
      const next = microtasks.shift()!;
      run(next, `Run microtask: ${next.name}.`);
    }
    const task = tasks.shift();
    if (!task) break;
    run(
      task,
      'The checkpoint is complete. In this trace the browser selects the timer task.',
    );
  }
  if (timers.length) throw new Error('Pending timer at trace end');
  record(
    null,
    'Trace complete. All modeled work has finished. Rendering depends on the browser.',
  );
  return frames;
}

export type Player = { index: number; playing: boolean };
export function advance(
  player: Player,
  action: 'step' | 'play' | 'pause' | 'reset' | 'tick',
  last: number,
): Player {
  if (action === 'reset') return { index: 0, playing: false };
  if (action === 'pause') return { ...player, playing: false };
  if (action === 'play')
    return { index: player.index === last ? 0 : player.index, playing: true };
  if (action === 'tick' && !player.playing) return player;
  const index = Math.min(player.index + 1, last);
  return { index, playing: action === 'tick' && index < last };
}
