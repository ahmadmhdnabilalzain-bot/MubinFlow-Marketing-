// Which job a command's reference check runs in: the one named, else the
// one already running, else (for a filing or delivery command) the
// order's own. The
// judging hold reads the order from that job folder's record, never from
// here.
import { usageContext } from './usage.mjs';

const FILES = ['step', 'build', 'signoff', 'hosting', 'adjust',
  'live-check', 'launch', 'file-build'];

export async function holdJob(cmd, argv, order, file) {
  const at = argv.indexOf('--job-number');
  if (at >= 0) return argv[at + 1];
  if (usageContext().job || !FILES.includes(cmd)) return undefined;
  const { jobNumberOf } = await import('./website-order-port.mjs');
  return jobNumberOf(file, order().orderId);
}
