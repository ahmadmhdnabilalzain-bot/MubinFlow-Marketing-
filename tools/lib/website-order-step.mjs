// How one order step is run by the flow and what its exit means to the
// job. A council that could not finish is not a refusal: its exit code
// says whether it comes back by itself or waits for a person.

/** Exit codes of a held council (the flow's own use 1 and 2). */
export const HELD_EXIT = { technical: 75, seat: 76 };

export const councilExit = (run) => HELD_EXIT[run.heldFor] ?? 1;

const ARGV = {
  // the council's answers are filed beside the order, so a run that
  // comes back asks only for what is missing
  'council-record': (f) => ['council', f, '--run-dir', `${f}.council`],
  'website-concept': (f, n) => ['make', f, 'website-concept',
    '--job-number', n],
  'concept-preview': (f, n) => ['make', f, 'concept-preview',
    '--job-number', n],
};

export const stepArgv = (step, file, jobNumber) =>
  ARGV[step]?.(file, jobNumber);

export function stepResult(step, exit) {
  if (!exit) return { ok: true };
  if (exit === HELD_EXIT.technical) {
    return { ok: false, code: 'technical', message: `${step}: too few `
      + 'seats answered; the drafts are kept and it comes back' };
  }
  if (exit === HELD_EXIT.seat) {
    return { ok: false, code: 'held', message: `${step}: a seat has not `
      + 'confirmed the ruling after two asks; the order waits' };
  }
  return { ok: false, code: 'failed',
    message: `${step} was refused by the flow` };
}
