// Each run of a door is the next pass of a talk's clock: a seat that gave
// nothing is due 10 and then 60 minutes after its first asking. The clock
// stops there, short of the wake at six hours.
const DUE = [0, 10, 60];

export function passClock(from: string) {
  let n = 0, base = Date.parse(from);
  const now = () => new Date(base
    + DUE[Math.min(n, DUE.length - 1)]! * 60_000).toISOString();
  const next = () => { n += 1; };
  /** A talk opened anew by an answer is asked on the same steps again. */
  const anew = () => { base = Date.parse(now()); n = 0; };
  /** `run` as one pass. */
  const pass = <A extends unknown[], T>(run: (...a: A) => Promise<T>) =>
    async (...a: A): Promise<T> => {
      try {
        return await run(...a);
      } finally {
        next();
      }
    };
  return { now, next, anew, pass };
}
