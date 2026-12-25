// The delivery commands of tools/visual-flow.mjs (LEDGER 4lo). They run
// under `node --import tsx`, so the packages' TypeScript is loaded only
// when one of them is asked for.
const DELIVERY = ['hosting', 'adjust', 'approve', 'live-check', 'launch',
  'file-build', 'hand-overs'];

/** Commands whose first argument after the order file is a flag. */
export const NO_FILE = ['approve', 'live-check', 'launch',
  'hand-overs'];

export const isDelivery = (cmd) => DELIVERY.includes(cmd);

export async function deliveryCommand(cmd, file, arg, opts) {
  if (cmd === 'hand-overs') {
    const { runHandOvers } = await import('./hand-over.mjs');
    const open = await runHandOvers(file, opts);
    console.log(open.length ? open.join('\n') : 'HAND-OVERS confirmed');
    if (open.length) process.exitCode = 1;
    return true;
  }
  const m = await import('./delivery-cli.mjs');
  return m.deliveryCommand(cmd, file, arg, opts);
}
