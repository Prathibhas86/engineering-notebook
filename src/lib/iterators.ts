export function* integers() {
  let n = 1;
  while (true) yield n++;
}

export function take<T>(source: Iterable<T>, limit: number) {
  if (!Number.isSafeInteger(limit) || limit < 0)
    throw new RangeError('Expected a nonnegative integer');
  const result: T[] = [];
  if (limit === 0) return result;
  for (const item of source) {
    result.push(item);
    if (result.length === limit) break;
  }
  return result;
}

export function compareWork(limit: number) {
  const input = Array.from({ length: 12 }, (_, i) => i + 1);
  let eager = 0,
    lazy = 0;
  const all = input.map((n) => {
    eager++;
    return n * n;
  });
  function* squares() {
    for (const n of input) {
      lazy++;
      yield n * n;
    }
  }
  const first = take(squares(), limit);
  return { eager, lazy, all: all.slice(0, limit), first };
}

export async function* pages(read: (page: number) => Promise<string[]>) {
  for (let page = 1; page <= 3; page++) {
    const rows = await read(page);
    yield rows;
  }
}
