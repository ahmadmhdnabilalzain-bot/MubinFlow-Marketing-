// The LanguageTool server beside a host (the Arabic tools tier): started
// with the host, restarted when it dies, on loopback only (the server's
// default without --public) with a memory limit. `ready` is true once it
// answers.
import { spawn } from 'node:child_process';
import { gatedFetch } from './usage.mjs';

/** `LANGUAGETOOL_PORT` moves the server and every caller of it. */
export const LT_PORT = Number(process.env.LANGUAGETOOL_PORT) || 8081;
export const LT_VERSION = '6.6'; // as tools/arabic-tools-setup.sh pins it

export const javaArgs = ({ dir, port = LT_PORT, heapMb = 768 }) => [
  `-Xmx${heapMb}m`, '-XX:+ExitOnOutOfMemoryError', '-cp',
  `${dir}/LanguageTool-${LT_VERSION}/languagetool-server.jar`,
  'org.languagetool.server.HTTPServer', '--port', String(port)];

export async function languageToolAnswers(port = LT_PORT) {
  try {
    const res = await gatedFetch(`http://127.0.0.1:${port}/v2/check`, {
      method: 'POST', body: new URLSearchParams({ language: 'ar',
        text: 'ا' }), signal: AbortSignal.timeout(5000) });
    return res.ok;
  } catch { return false; }
}

const pause = (ms) => new Promise((done) => setTimeout(done, ms));

export function superviseLanguageTool({ dir, port = LT_PORT, heapMb,
  retryMs = 2000, log = console.log,
  command = ['java', javaArgs({ dir, port, heapMb })] }) {
  let child, timer, stopped = false, borrowed = false;
  const later = () => {
    timer = setTimeout(() => { timer = undefined; start(); }, retryMs);
  };
  const again = (why) => {
    child = undefined;
    if (stopped || timer) return;
    log(`languagetool: ${why}; starting again`);
    later();
  };
  // another host on this machine may run one already: it is used, and
  // watched, and ours is started only when it answers no more
  async function start() {
    const there = await languageToolAnswers(port);
    if (stopped) return;
    if (there) {
      if (!borrowed) log(`languagetool: using the one on port ${port}`);
      borrowed = true;
      return later();
    }
    borrowed = false;
    child = spawn(command[0], command[1], { stdio: 'ignore' });
    child.once('error', (e) => again(e.message));
    child.once('exit', (code, sig) => again(`ended (${sig ?? code})`));
  }
  const answers = () => languageToolAnswers(port);
  async function ready(timeoutMs = 120_000) {
    for (const end = Date.now() + timeoutMs; Date.now() < end;) {
      if ((child?.pid || borrowed) && await answers()) return true;
      await pause(Math.min(retryMs, 500));
    }
    return false;
  }
  async function stop() {
    stopped = true;
    clearTimeout(timer);
    if (!child?.pid || child.exitCode !== null) return;
    const gone = new Promise((done) => child.once('exit', done));
    if (child.kill('SIGTERM')) await gone;
  }
  start();
  return { answers, ready, stop, pid: () => child?.pid };
}
