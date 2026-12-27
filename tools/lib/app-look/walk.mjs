// The run of an order's steps. A step that returns without moving the
// order is run again, and each run pays its seats: three, then it stops.
export const STILL = 3;

/** Runs `run(step)` while `at()` names one of `steps`. */
export async function walk({ at, steps, run }) {
  let still = 0;
  for (let step = at(); steps[step]; step = at()) {
    await run(step);
    still = at() === step ? still + 1 : 0;
    if (still >= STILL) {
      throw new Error(`the order did not move: ${step} ran ${STILL} times `
        + 'and left it where it stood');
    }
  }
}
