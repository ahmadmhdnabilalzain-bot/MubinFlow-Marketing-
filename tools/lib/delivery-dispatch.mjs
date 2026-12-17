// The delivery commands of tools/visual-flow.mjs (LEDGER 4lo). They run
// under `node --import tsx`, so the packages' TypeScript is loaded only
// when one of them is asked for.
const DELIVERY = ['hosting', 'adjust', 'approve', 'live-check', 'launch',
  'file-build', 'file-visual-floor'];

/** Commands whose first argument after the order file is a flag. */
export const NO_FILE = ['approve', 'live-check', 'launch'];

export const isDelivery = (cmd) => DELIVERY.includes(cmd);

export async function deliveryCommand(cmd, file, arg, opts) {
  const m = await import('./delivery-cli.mjs');
  return m.deliveryCommand(cmd, file, arg, opts);
}
