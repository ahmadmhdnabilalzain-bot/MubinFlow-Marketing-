// The one plain run of the Claude command for a seat: what it printed,
// and no waiting on a silent one. The limit is the seat's (quietLimit,
// seat-silence.mjs): every output resets it, past it the whole process
// group is killed and the caller gets an error marked as silence. Calls
// that carry pictures go through claudeAsk (claude-ask.mjs) instead.
import { spawnClaude } from './claude-spawn.mjs';
import { quietLimit } from './seat-silence.mjs';
import { killOnStop, turnBeat } from './turn-stop.mjs';

/** The exit code of a command whose seat gave nothing back, so that the
 * process that started it knows silence from failure. */
export const SILENT_EXIT = 75;
/** The same for a refused key or credit: the team's to mend. */
export const ACCOUNT_EXIT = 77;

/** A child in its own group no longer hears the terminal's signal: end
 * the group with us, then let the signal do what it would have done. Put
 * on before the child starts, so no signal falls between; `of()` is the
 * child. */
function endsWithUs(of) {
  const signals = ['SIGINT', 'SIGTERM'];
  const off = () => signals.forEach((s) => process.off(s, hand));
  function hand(signal) {
    try { process.kill(-of().pid, 'SIGKILL'); } catch { /* over */ }
    off();
    if (!process.listenerCount(signal)) process.kill(process.pid, signal);
  }
  signals.forEach((s) => process.on(s, hand));
  return off;
}

/** Runs the command with `args`, `input` on its standard input:
 * { code, out, err } once it has ended. */
export function runClaude(args, input) {
  return new Promise((resolve, reject) => {
    let p;
    const off = endsWithUs(() => p);
    try {
      p = spawnClaude(args, { group: true });
    } catch (e) {
      off();
      throw e;
    }
    killOnStop(p);
    const limit = quietLimit(p, (e) => { off(); reject(e); });
    const beat = turnBeat();
    const got = { out: '', err: '' };
    const hear = (to) => (d) => {
      got[to] += d;
      beat();
      limit.heard();
    };
    const end = () => { limit.off(); off(); };
    p.stdout.on('data', hear('out'));
    p.stderr.on('data', hear('err'));
    p.on('error', (e) => { end(); reject(e); });
    p.on('close', (code) => { end(); resolve({ code, ...got }); });
    // a command that ends unread breaks the pipe: its exit says why
    p.stdin.on('error', () => {});
    p.stdin.end(input);
  });
}
