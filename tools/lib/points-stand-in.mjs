// The seat that gives a turn its points in a test run (tools/tmp.mjs
// loads this before every test process): a stand-in, answering as every
// stand-in does, through points-testkit. The rule itself stays on.
globalThis[Symbol.for('mf.points-seat')] = async ({ task }) => {
  const { pointedReply } = await import('./points-testkit.mjs');
  return { text: pointedReply(task, '{}') };
};
