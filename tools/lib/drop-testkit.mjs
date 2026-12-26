// For tests: one call of a run dropped, to prove a rerun takes it up.

/** Calls counted over every run; the `at`-th throws, once. */
export function dropper(at) {
  const calls = { n: 0, dropped: null, names: [] };
  const may = (name) => {
    calls.n += 1;
    calls.names.push(name);
    if (calls.n === at) {
      calls.dropped = name;
      throw new Error(`dropped: ${name}`);
    }
  };
  return { calls, may };
}
