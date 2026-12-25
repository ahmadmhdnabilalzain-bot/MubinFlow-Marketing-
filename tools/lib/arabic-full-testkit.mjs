// For stand-in seats of an arabic-pass talk: a short reply written out as
// the whole message `task` asks for, its own fields (the open lines, the
// mended lines, its yes or no) kept.
import { wholeTo } from './talk-full-testkit.mjs';

export function keeping(task, reply) {
  const whole = wholeTo(task, reply);
  if (whole === reply) return reply;
  let own = {};
  try { own = JSON.parse(reply); } catch { /* words only */ }
  return JSON.stringify({ ...own, ...JSON.parse(whole) });
}
