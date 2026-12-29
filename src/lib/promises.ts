export function timeline(delays: number[], sequential = false) {
  let cursor = 0;
  return delays.map((delay, i) => {
    const start = sequential ? cursor : 0;
    cursor = start + delay;
    return { id: String.fromCharCode(65 + i), start, end: cursor };
  });
}

export function compare(delays: number[], failures: boolean[]) {
  const jobs = timeline(delays).map((job, i) => ({
    ...job,
    failed: failures[i],
  }));
  const ordered = [...jobs].sort((a, b) => a.end - b.end);
  const last = ordered[ordered.length - 1];
  const firstError = ordered.find((j) => j.failed);
  const firstSuccess = ordered.find((j) => !j.failed);
  const outcome = (j: typeof last) =>
    j.failed ? 'reject ' + j.id + ' error' : 'fulfill ' + j.id;
  const list = (items: string[]) => '[' + items.join(', ') + ']';
  const row = (label: string, time: number, result: string) => ({
    label: label + ' · ' + time + ' s',
    result,
  });
  return [
    row('Completion', last.end, ordered.map((j) => j.id).join(' → ')),
    row(
      'all',
      firstError?.end ?? last.end,
      firstError
        ? outcome(firstError)
        : 'fulfill ' + list(jobs.map((j) => j.id)),
    ),
    row(
      'allSettled',
      last.end,
      'fulfill ' +
        list(jobs.map((j) => j.id + (j.failed ? ' rejected' : ' fulfilled'))),
    ),
    row('race', ordered[0].end, outcome(ordered[0])),
    row(
      'any',
      firstSuccess?.end ?? last.end,
      firstSuccess
        ? outcome(firstSuccess)
        : 'reject AggregateError ' + list(jobs.map((j) => j.id + ' error')),
    ),
  ];
}

export function servers(delays: number[]) {
  const jobs = timeline(delays);
  const groups = [jobs.slice(0, 2), jobs.slice(2)];
  const finish = groups.map((group) => Math.max(...group.map((j) => j.end)));
  const winner = finish[0] <= finish[1] ? 0 : 1;
  const end = Math.max(...finish);
  const pair = groups.map(
    (group) => '[' + group.map((j) => j.id).join(', ') + ']',
  );
  return [
    {
      label: 'Completion',
      result: jobs
        .sort((a, b) => a.end - b.end)
        .map((j) => j.id)
        .join(' → '),
    },
    { label: 'Historical · ' + finish[winner] + ' s', result: pair[winner] },
    { label: 'Flat · ' + end + ' s', result: '[A, B, C, D]' },
    { label: 'Nested · ' + end + ' s', result: '[' + pair.join(', ') + ']' },
  ];
}
