export function* counter() {
  let total = 1;
  const add = yield total;
  total += add ?? 1;
  yield total;
  total += 1;
  yield total;
}
