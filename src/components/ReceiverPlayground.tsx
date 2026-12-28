import { ExperimentOutput, useExperimentOutput } from './ExperimentOutput';

export default function ReceiverPlayground() {
  const { log, entries, clear } = useExperimentOutput();
  function run() {
    clear();
    const panel = {
      label: 'Inbox',
      read() {
        return this.label;
      },
    };
    const read = panel.read;
    const other = { label: 'Sent', read };
    log('panel.read()', panel.read());
    try {
      log('read()', read());
    } catch (error) {
      if (!(error instanceof TypeError)) throw error;
      log('read()', error.name);
    }
    log('other.read()', other.read());
    log('read.call(other)', read.call(other));
  }
  return (
    <>
      <button type="button" className="experiment-run" onClick={run}>
        Run the four calls
      </button>
      <ExperimentOutput entries={entries} clear={clear} />
    </>
  );
}
