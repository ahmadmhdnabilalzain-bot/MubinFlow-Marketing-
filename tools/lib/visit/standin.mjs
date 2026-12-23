// A stand-in for the rented machine, for the tests: it notes every
// program run and every call to the page, and answers from a script.
import { COMMANDS } from './agent/commands.mjs';
import { recorder } from './agent/recorder.mjs';
import { RENDERER } from './agent/pageops.mjs';

export const NVIDIA = 'ANGLE (NVIDIA Corporation, NVIDIA GeForce RTX 4090)';

/** Eight bytes of one screen reading: `n` distinct frames a second. */
export function reading(perSecond, seconds = 3, rate = 60) {
  const out = Buffer.alloc(rate * seconds * 12);
  for (let i = 0; i < rate * seconds; i++) {
    out[i * 12] = Math.floor(i * perSecond / rate) % 251;
  }
  return out;
}

export function standIn(over = {}) {
  const log = [];
  let now = 0;
  const page = { renderer: NVIDIA, fps: 60, shown: 60, refusal: '',
    inField: false, title: 'A site', state: 'complete',
    url: 'https://example.com/', ...over };
  const m = { mode: 'desktop', lane: 'a', count: 0, dir: '/visit', status: 200,
    pointer: { x: 0, y: 0 }, lightPage: 'http://127.0.0.1:9001/',
    log, page, clock: () => now, sleep: async (ms) => { now += ms; },
    advance: (ms) => { now += ms; },
    x: { run: async (cmd, args) => { log.push([cmd, ...args]);
      if (cmd === 'ffprobe') return `${page.seconds ?? 5}\n`;
      return cmd === 'nvidia-smi' ? 'NVIDIA GeForce RTX 4090\n' : ''; },
    spawn: (cmd, args) => { log.push(['spawn', cmd, ...args]);
      let quit;
      const done = new Promise((r) => { quit = r; });
      const stdin = { text: '', write(s) {
        this.text += s;
        quit(page.exit ?? 0);
      } };
      if (page.dies) quit(1);
      return { stdin, done }; } },
    send: async (method, params) => { log.push([method, params]); },
    evaluate: async (js) => {
      if (js === RENDERER) return page.renderer;
      if (js.includes('elementFromPoint')) return page.refusal;
      if (js.includes('activeElement')) return page.inField;
      if (js === 'document.title') return page.title;
      if (js === 'document.readyState') return page.state;
      return page.url;
    },
    read: async () => reading(page.shown),
    size: async () => 1234 };
  m.fps = async () => page.fps;
  m.renderer = async () => page.renderer;
  m.go = async (url) => { log.push(['go', url]); };
  m.rec = recorder(m);
  return m;
}

export const run = (m, name, args = {}) => COMMANDS[name](m, args);
export const ran = (m, cmd) => m.log.filter((l) => l[0] === cmd);
