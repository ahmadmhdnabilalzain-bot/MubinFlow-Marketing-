// Every command a visit takes. `m` is the machine: the page (send,
// evaluate), the screen (x.run, x.spawn), a clock and a sleep, so each
// command runs as it is against a stand-in machine.
import { MODES, applyMode, rect, toPage, toScreen } from './screen.mjs';
import { clickRefusal, drawRefusal, IN_FIELD } from './guards.mjs';
import { drag, glide, press, swipe, tap, wheel } from './hands.mjs';
import { lookArgs, proof } from './recorder.mjs';
import { open } from './pageops.mjs';
import { figures } from './figures.mjs';

const num = (v, name) => {
  if (!Number.isFinite(Number(v))) throw new Error(`${name} is no number`);
  return Number(v);
};
const phone = (m) => MODES[m.mode].touch;
const point = (m, a, x = 'x', y = 'y') => (phone(m) ? toPage : toScreen)(
  m.mode, num(a[x], x), num(a[y], y));

async function move(m, a) {
  if (phone(m)) throw new Error('a phone has no pointer: tap or swipe');
  await glide(m, point(m, a), a.ms && num(a.ms, 'ms'));
  return { at: [Number(a.x), Number(a.y)] };
}

async function click(m, a) {
  const css = toPage(m.mode, num(a.x, 'x'), num(a.y, 'y'));
  const why = await m.evaluate(clickRefusal(css.x, css.y));
  if (why) throw new Error(`not clicked: ${why}`);
  if (phone(m)) await tap(m, css);
  else {
    await glide(m, point(m, a));
    await m.sleep(250);
    await press(m);
  }
  await m.sleep(400);
  return { clicked: [Number(a.x), Number(a.y)] };
}

async function hold(m, a) {
  const ms = Math.min(15_000, num(a.ms ?? 1500, 'ms'));
  const css = toPage(m.mode, num(a.x, 'x'), num(a.y, 'y'));
  const why = await m.evaluate(clickRefusal(css.x, css.y));
  if (why) throw new Error(`not pressed: ${why}`);
  if (phone(m)) await tap(m, css, ms);
  else {
    await glide(m, point(m, a));
    await press(m, ms);
  }
  return { held: ms };
}

async function pull(m, a) {
  const from = point(m, a);
  const to = point(m, a, 'x2', 'y2');
  const ms = Math.min(8000, num(a.ms ?? 900, 'ms'));
  if (phone(m)) {
    await swipe(m, from, to, ms);
    await unpick(m);
  } else {
    await glide(m, from);
    await drag(m, to, ms);
  }
  return { dragged: ms };
}

/** A finger that has pressed and moved leaves text picked out. */
const unpick = (m) => m.evaluate('getSelection().removeAllRanges()');

/** A phone reads on by quick finger flicks, most of the screen each. */
async function flick(m, at, dy) {
  const reach = MODES[m.mode].css.h * 0.7;
  for (let left = Math.abs(dy); left > 1; left -= reach) {
    const d = Math.sign(dy) * Math.min(left, reach);
    await swipe(m, { x: at.x, y: at.y + d / 2 },
      { x: at.x, y: at.y - d / 2 }, 200);
  }
  await unpick(m);
}

/** dy is in pixels of the last picture; positive reads on. */
async function scroll(m, a) {
  const k = MODES[m.mode].css.w / MODES[m.mode].look;
  const dy = num(a.dy, 'dy') * k;
  const ms = Math.min(20_000, num(a.ms
    ?? Math.max(600, Math.abs(dy) * 1.4), 'ms'));
  const at = a.x === undefined
    ? { x: MODES[m.mode].css.w / 2, y: MODES[m.mode].css.h / 2 }
    : toPage(m.mode, num(a.x, 'x'), num(a.y, 'y'));
  if (phone(m)) await flick(m, at, dy);
  else await wheel(m, { dy, at, ms });
  return { scrolled: Math.round(dy), ms };
}

const KEYS = ['Return', 'Escape', 'Tab', 'space', 'Up', 'Down', 'Left',
  'Right', 'Page_Up', 'Page_Down', 'Home', 'End'];

async function key(m, a) {
  if (!KEYS.includes(a.name)) throw new Error(`keys: ${KEYS.join(' ')}`);
  if (['Return', 'space'].includes(a.name) && await m.evaluate(IN_FIELD)) {
    throw new Error('not pressed: it could send a form');
  }
  await m.x.run('xdotool', ['key', a.name]);
  return { key: a.name };
}

async function type(m, a) {
  if (await m.evaluate(IN_FIELD)) {
    throw new Error('not typed: nothing is typed into a form');
  }
  await m.x.run('xdotool', ['type', '--delay', '110', '--',
    String(a.text ?? '')]);
  return { typed: String(a.text ?? '').length };
}

async function size(m, mode) {
  if (!MODES[mode]) throw new Error('no such size');
  if (m.rec.on()) throw new Error('stop the recording first');
  m.mode = mode;
  await applyMode(m.send, mode);
  await m.send('Page.reload');
  await m.sleep(3000);
  return { mode, pictureWidth: MODES[mode].look, records: rect(mode) };
}

async function look(m, a) {
  const width = a.full ? rect(m.mode).w : MODES[m.mode].look;
  const name = `look-${String(m.count += 1).padStart(3, '0')}.jpg`;
  await m.x.run('ffmpeg', lookArgs(m.mode, width, `${m.dir}/${name}`));
  return { picture: name, width };
}

async function record(m, a) {
  if (a.on === 'off') return m.rec.stop();
  if (a.on !== 'on') throw new Error('record on or record off');
  m.proof ??= await proof(m, m.lightPage);
  const why = m.proof.refusal
    || drawRefusal({ ...m.proof, renderer: await m.renderer() });
  if (why) {
    m.proof = null;
    throw new Error(`not recording: ${why}`);
  }
  return m.rec.start();
}

export const COMMANDS = {
  open: (m, a) => open(m, a.url),
  look,
  move,
  hover: async (m, a) => {
    await move(m, a);
    await m.sleep(Math.min(5000, num(a.wait ?? 900, 'wait')));
    return { hovered: [Number(a.x), Number(a.y)] };
  },
  click,
  press: hold,
  drag: pull,
  wheel: scroll,
  key,
  type,
  back: async (m) => {
    await m.evaluate('history.back()');
    await m.sleep(1500);
    return { url: await m.evaluate('location.href') };
  },
  phone: (m) => size(m, 'phone'),
  tablet: (m) => size(m, 'tablet'),
  desktop: (m, a) => size(m,
    String(a.size) === '1080' ? 'desktop1080' : 'desktop'),
  record,
  figures,
  fps: async (m) => ({ fps: await m.fps(), mode: m.mode }),
  gpu: async (m) => ({ renderer: await m.renderer(), card: (await m.x.run(
    'nvidia-smi', ['--query-gpu=name', '--format=csv,noheader'])).trim() }),
  proof: async (m) => {
    if (m.rec.on()) throw new Error('stop the recording first');
    m.proof = await proof(m, m.lightPage);
    return m.proof;
  },
  taken: async (m, a) => {
    if (a.name !== m.rec.on() && await m.hash(a.name) === a.sha256) {
      m.unfetched.delete(a.name);
    }
    return { unfetched: [...m.unfetched] };
  },
  store: async (m, a) => {
    m.copy.use({ id: String(a.id), token: String(a.token) });
    return { copies: true };
  },
  status: async (m) => ({ mode: m.mode, recording: m.rec.on(),
    endsInMin: m.endsAt ? Math.round((m.endsAt - m.clock()) / 60_000) : null,
    unfetched: [...(m.unfetched ?? [])],
    stored: m.copy?.stored() ?? [], copying: m.copy?.busy() ?? false,
    copyError: m.copy?.error() ?? null,
    copyWaiting: m.copy?.waiting?.() ?? [],
    url: await m.evaluate('location.href') }),
};

/** One command at a time, so two never fight over the pointer. */
export function runner(m, table = COMMANDS) {
  let chain = Promise.resolve();
  return (name, args = {}) => {
    const fn = Object.hasOwn(table, name) && table[name];
    if (!fn) return Promise.reject(new Error(`no command "${name}"`));
    const next = chain.then(() => fn(m, args));
    chain = next.catch(() => {});
    return next;
  };
}
