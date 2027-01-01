// The passes of a talk's clock from its first: a seat that gives nothing is
// due again 10, 60, 360 minutes after it, then every 360.
const DUE = [0, 10, 60];

export const passMinute = (n: number) =>
  n < DUE.length ? DUE[n]! : 360 * (n - DUE.length + 1);

/** The clock of a run of passes: `next()` moves to the following one. */
export function passes(from: string) {
  let n = 0;
  return {
    now: () => new Date(Date.parse(from) + passMinute(n) * 60_000)
      .toISOString(),
    next: () => { n += 1; },
  };
}
