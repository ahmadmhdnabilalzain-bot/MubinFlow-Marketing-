// Screens on photographed monitors, as a step of the picture flow (LEDGER
// 4zd): the written piece names what each monitor shows, the picture is
// taken with that many blank screens, each screen is found, pinned and
// checked, and a picture that hides a corner is taken again. Nobody
// marks a corner by hand in a client's order.
import { createRequire } from 'node:module';
import { findScreens, pinScreens } from './social-pin-screen.mjs';
import { inventedForm, STYLES } from './social-monitor-forms.mjs';

const sharp = createRequire(new URL(
  '../../packages/asset-pipe/package.json', import.meta.url))('sharp');

export const TAKES = 3;
export const MOST = 4;

/** Why this list of monitors cannot be made. `desktop`: filed screens. */
export function monitorFaults(list, desktop = [], at = 'monitors') {
  if (list === undefined) return [];
  if (!Array.isArray(list) || !list.length || list.length > MOST) {
    return [`${at} lists one to ${MOST} monitors, left to right`];
  }
  const out = list.flatMap((m, i) => {
    const here = `${at}[${i}]`;
    if (!!m?.screen === !!m?.form) return [`${here} is either {"screen"} `
      + 'or {"form"}'];
    if (m.screen) return desktop.some((d) => d.id === m.screen) ? []
      : [`${here}: no filed desktop screen "${m.screen}"; choose from ${
        desktop.map((d) => d.id).join(', ') || 'none'}`];
    return STYLES[m.form.style] && m.form.title ? [] : [`${here}.form `
      + `needs a title and a style: ${Object.keys(STYLES).join(', ')}`];
  });
  const styles = list.filter((m) => m?.form).map((m) => m.form.style);
  if (new Set(styles).size !== styles.length) out.push(`${at}: each `
    + 'invented system is from a different maker: no style twice');
  return out;
}

const COUNT = ['no', 'one', 'two', 'three', 'four'];

/** What the picture must hold for the screens to be laid on it. */
export const monitorClause = (n) => ` Exactly ${COUNT[n]} computer monitor${
  n > 1 ? 's' : ''} face${n > 1 ? '' : 's'} the camera, large, each `
  + 'switched on and showing a completely plain, bright, evenly lit white '
  + 'screen with nothing on it, inside a thin dark bezel. Every screen is '
  + 'seen whole with all four corners: no head, shoulder, hand, cup, lamp '
  + 'or plant stands in front of any screen, and no screen leaves the '
  + 'frame. No other screen or white panel anywhere in the picture.';

const PHONE = ' One smartphone held in a hand, seen from behind the holder'
  + '\'s shoulder, its screen facing the camera, large in the frame (a '
  + 'fifth of its width or more), upright, completely plain bright white '
  + 'with nothing on it, all four corners clear of fingers. No other lit '
  + 'screen anywhere.';

const LOCATE = (n, phone) => `The picture should hold ${n} ${phone
  ? 'smartphone(s)' : 'computer monitor(s)'} `
  + 'with blank white screens facing the camera. Give one box round the '
  + 'lit screen area (not the stand) of each, a little generous, left to '
  + 'right, each number a fraction of the picture. Answer one JSON object '
  + 'only: {"boxes":[{"x":0,"y":0,"w":0,"h":0}],"problem":""}. Name in '
  + '"problem" a screen that anything stands in front of, a monitor too '
  + 'few or too many, or a screen that already shows something; else "".';

/** The seat that looks for the screens: `ask` as claudeAsk. */
export const screenSeer = (ask, model) => async (bytes, n, phone,
  asked) => {
  const { text } = await ask({ channel: 'direction',
    step: 'locate', model,
    task: asked ? `${LOCATE(n, phone)}\nThe maker asks: ${asked}`
      : LOCATE(n, phone), files: [{ name: 'picture.png', bytes }] });
  const found = /\{[\s\S]*\}/.exec(String(text));
  if (!found) throw new Error('the screens could not be looked for');
  return JSON.parse(found[0]);
};

const clamp = (v, max) => Math.max(0, Math.min(max, Math.round(v)));

/** The one lit screen inside a box, as corners of the whole picture. */
async function screenIn(photo, box, { width: W, height: H }, how) {
  const pad = 0.12;
  const left = clamp((box.x - box.w * pad) * W, W - 2);
  const top = clamp((box.y - box.h * pad) * H, H - 2);
  const width = clamp(box.w * (1 + 2 * pad) * W, W - left);
  const height = clamp(box.h * (1 + 2 * pad) * H, H - top);
  if (width < 8 || height < 8) return null;
  const cut = await sharp(photo).extract({ left, top, width, height })
    .png().toBuffer();
  const area = (q) => (q[1][0] - q[0][0]) * (q[3][1] - q[0][1]);
  const biggest = async (how) => (await findScreens(cut, { least: 0.2,
    ...how })).sort((a, b) => area(b) - area(a))[0];
  const best = how.round ? await biggest(how)
    : await biggest({}) ?? (how.faceOn ? await biggest(how) : null);
  return best?.map(([x, y]) => [x + left, y + top]) ?? null;
}

// the soft rim of a lit screen is taken in; the dark bezel is kept by
// the pinning itself
const grown = (q, size, by = 2) => {
  const mid = [0, 1].map((k) => q.reduce((s, p) => s + p[k], 0) / 4);
  return q.map((p) => p.map((v, k) => clamp(v + Math.sign(v - mid[k]) * by,
    (k ? size.height : size.width) - 1)));
};

/** The corners of the `n` screens, or an error that says which is not
 * whole. Without `see` the whole picture is searched. `fixed`: a picture
 * that cannot be taken again, where a covered corner is completed for a
 * screen seen face on. */
export async function findMonitors(photo, n, see, fixed = false, phone) {
  const size = await sharp(photo).metadata();
  let found;
  if (see) {
    const a = await see(photo, n, phone);
    if (a.problem && !fixed) throw new Error(a.problem);
    const boxes = [...a.boxes ?? []].sort((p, q) => p.x - q.x);
    if (boxes.length !== n) throw new Error(`${boxes.length} screens seen, `
      + `${n} planned`);
    found = await Promise.all(boxes.map((b) => screenIn(photo, b, size,
      { faceOn: fixed, round: phone })));
  } else found = await findScreens(photo);
  if (found.length !== n || found.some((q) => !q)) throw new Error(
    `${found.filter(Boolean).length} of ${n} blank screens have all four `
    + 'corners clear');
  const narrow = found.find((q) => q[1][0] - q[0][0] < size.width * 0.07);
  if (narrow) throw new Error('a screen is too small to read as a system');
  return found.map((q) => grown(q, size));
}

/** The picture with every planned monitor showing what the piece names. */
const isPhone = (monitors, desktop) => monitors.every((m) =>
  desktop.find((d) => d.id === m.screen)?.phone);

export async function pinPlan(photo, monitors, desktop, see, fixed) {
  const corners = await findMonitors(photo, monitors.length, see, fixed,
    isPhone(monitors, desktop));
  const pins = await Promise.all(monitors.map(async (m, i) => ({
    corners: corners[i], screen: m.screen
      ? desktop.find((d) => d.id === m.screen).file
      : await inventedForm(m.form) })));
  return { bytes: await pinScreens(photo, pins), corners };
}

/** A picture taken until its planned screens can be pinned: `make(words,
 * take)` pays for (or has kept) one take and returns { bytes, standIn }. */
export async function monitored({ monitors, desktop = [], make, see }) {
  if (!monitors?.length) return make('', 0);
  const faults = monitorFaults(monitors, desktop);
  if (faults.length) throw new Error(faults.join('; '));
  let why = '';
  for (let take = 0; take < TAKES; take++) {
    const r = await make((isPhone(monitors, desktop) ? PHONE
      : monitorClause(monitors.length)) + (why
      && ` The last picture failed because ${why}: frame it so this cannot `
      + 'happen.'), take);
    if (r.standIn) return r;
    try {
      const made = await pinPlan(r.bytes, monitors, desktop, see, r.fixed);
      return { ...r, bytes: made.bytes, corners: made.corners,
        takes: take + 1 };
    } catch (e) { why = e.message; }
    if (r.fixed) break;
  }
  return { standIn: true, bytes: Buffer.alloc(0),
    why: `no picture took the monitors after ${TAKES} takes: ${why}` };
}
