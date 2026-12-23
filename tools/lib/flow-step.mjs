// One record filed by the flow's own `step`, keeping what it refused: an
// owner's hold is a wait, never lifted or routed around.
export async function refusedBy(flow, argv) {
  const refused = [];
  const log = console.log;
  console.log = (...a) => {
    const line = a.join(' ');
    if (line.startsWith('REFUSED ')) refused.push(line.slice(8));
    log(...a);
  };
  const was = process.exitCode;
  try { await flow.main(argv); } finally {
    console.log = log;
    // the step's refusals are returned; only the caller's own code stands
    process.exitCode = was ?? 0;
  }
  return refused;
}

/** The refusal of a sign-off `step` did not take: a hold waits. */
export function unsignedResult(artifact, why) {
  const held = why.find((w) => w.startsWith('held'));
  return held ? { ok: false, code: 'not-connected',
    message: `${artifact}: ${held}` }
    : { ok: false, code: 'failed',
      message: `${artifact}: the flow refused the director's sign-off: `
        + (why.join(' | ') || 'no reason given') };
}
