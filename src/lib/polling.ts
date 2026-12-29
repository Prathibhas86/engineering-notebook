export function schedule(gap: number, duration: number) {
  return ['Interval', 'Timeout'].flatMap((kind, k) =>
    Array.from({ length: 4 }, (_, i) => {
      const start = i * (gap + k * duration);
      return { kind, id: i + 1, start, end: start + duration };
    }),
  );
}
export type Outcome = 'Success' | 'HTTP 404' | 'HTTP 503' | 'Network failure';
export function mockRows(
  delay: number,
  outcome: Outcome,
  signal: AbortSignal,
): Promise<string> {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted();
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', abort);
      if (outcome === 'Network failure') reject(new TypeError(outcome));
      else if (outcome !== 'Success') reject(new Error(outcome));
      else resolve('2 rows');
    }, delay);
    function abort() {
      clearTimeout(timer);
      reject(signal.reason);
    }
    signal.addEventListener('abort', abort, { once: true });
  });
}
export function retryPlan(base: number, failures: number) {
  // Fixed samples make full jitter reproducible for readers.
  return [0.5, 0.75, 0.25, 0.625].slice(0, failures).map((sample, i) => {
    const cap = Math.min(8000, base * 2 ** i);
    return { cap, wait: Math.floor(cap * sample) };
  });
}
