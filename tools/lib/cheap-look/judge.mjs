// The eye's two answers (5co, the lead's ruling). (A) the lines: a line
// stops only with its place, what is seen there and its own test met,
// and a fresh second reader must agree, at that part enlarged. (B) the
// whole: two fresh readers put the work beside two case sheets without
// being told which is ours. Either answer alone can stop the piece.
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { eyeReview, faultText, parseJson } from './eye.mjs';
import { readList } from './list.mjs';

export const CONFIRM_SYSTEM = 'You are a second, fresh design reader. '
  + 'Another reader flagged some lines. Look for yourself at the enlarged '
  + 'part, beside the case sheets. Agree only when you see it and the '
  + 'line\'s own test of cheapness is met. Answer JSON only: '
  + '{"agree":["C2",...]}.';
export const WHOLE_SYSTEM = 'You are a fresh reader of web design. You are '
  + 'shown three pieces A, B and C and are not told where they come from. '
  + 'Answer JSON only: {"cheapest":"A"|"B"|"C","apart":"none"|"slight"|'
  + '"clear","why":["what exactly makes it so", ...]}: which would you '
  + 'believe cost least, how far below the others it is, and why.';
const READERS = 2;

/** The case sheet pictures to compare with: MF_CASE_SHEETS, a folder of
 * them outside the repository (tools/clean-pool-pictures.mjs), one folder
 * a site. */
export function caseSheetPictures(dir = process.env.MF_CASE_SHEETS) {
  if (!dir || !fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { recursive: true }).map(String)
    .filter((f) => /\.(jpe?g|png)$/i.test(f)).sort()
    .map((f) => ({ name: path.basename(f), site: f.split(path.sep)[0],
      bytes: fs.readFileSync(path.join(dir, f)) }));
}

/** The flagged part, twice the size; the whole picture when it cannot. */
export function enlarged(picture, box) {
  if (!Array.isArray(box) || box.length !== 4 || box.some((n) => !(n >= 0
    && n <= 1))) return picture;
  const [x, y, w, h] = box;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cheap-crop-'));
  try {
    const [from, to] = ['in.jpg', 'out.jpg'].map((f) => path.join(tmp, f));
    fs.writeFileSync(from, picture.bytes);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', from, '-vf',
      `crop=iw*${w || 1}:ih*${h || 1}:iw*${x}:ih*${y},`
      + 'scale=\'min(1600,iw*2)\':-2', to], { stdio: 'ignore' });
    return { ...picture, name: `part-${picture.name}`,
      bytes: fs.readFileSync(to) };
  } catch { return picture; } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

/** (A2): the flagged lines a fresh reader also sees. */
async function confirm({ ask, model, pictures, sheets, broken }) {
  const lines = readList();
  const parts = broken.map((b) => enlarged(pictures[(b.picture ?? 1) - 1]
    ?? pictures[0], b.box));
  const task = broken.map((b, i) => `${b.id} (flagged picture ${i + 1}, `
    + `${b.where}): ${lines.find((l) => l.id === b.id).text}`).join('\n');
  const files = [...parts.map((p, i) => ({ name: `flag-${i + 1}.jpg`,
    bytes: p.bytes })), ...sheets];
  const r = await ask({ step: 'review', model, system: CONFIRM_SYSTEM,
    task: `The flagged lines. The last ${sheets.length} pictures are case `
      + `sheets.\n${task}`, files });
  const agree = parseJson(r.text)?.agree;
  if (!Array.isArray(agree)) {
    return { broken, cost: r.costUsd ?? 0,
      fault: 'the second look gave no answer: the first stands' };
  }
  return { broken: broken.filter((b) => agree.includes(b.id)),
    cost: r.costUsd ?? 0 };
}

const orderOf = (files, turn) => [...files].sort((a, b) => [a, b].map((f) =>
  crypto.createHash('sha256').update(`${turn}`).update(f.bytes)
    .digest('hex')).reduce((x, y) => x.localeCompare(y)));

/** (B): one blind reader. `below`: the work is clearly the cheapest. */
async function reader({ ask, model, work, sheets, turn }) {
  const set = orderOf([work, ...sheets], turn);
  const r = await ask({ step: 'review', model, system: WHOLE_SYSTEM,
    task: 'Pieces A, B and C are the three pictures, in that order.',
    files: set.map((f, i) => ({ name: `${'ABC'[i]}.jpg`, bytes: f.bytes })) });
  const said = parseJson(r.text);
  if (!said?.cheapest) throw new Error('the whole comparison got no answer');
  return { cost: r.costUsd ?? 0, why: said.why ?? [], apart: said.apart,
    below: said.cheapest === 'ABC'[set.indexOf(work)]
      && said.apart === 'clear' };
}

async function whole(o) {
  const readers = [];
  for (let turn = 0; turn < READERS; turn += 1) {
    readers.push(await reader({ ...o, turn }));
    // the second is only worth paying for when the first stops
    if (!readers.at(-1).below) break;
  }
  return { readers, cost: readers.reduce((n, r) => n + r.cost, 0),
    below: readers.length === READERS && readers.every((r) => r.below) };
}

/** Both answers: { ok, broken, remarks, whole, faults, costUsd, calls }. */
export async function judgeEye({ ask, model = 'claude-sonnet-5-6', pictures,
  kind, sheets, site, sheetPictures: given = caseSheetPictures() }) {
  // two sheets, never of the piece's own site
  const sheetPictures = given.filter((s) => !site || s.site !== site)
    .slice(0, 2);
  const first = await eyeReview({ ask, model, pictures, kind, sheets });
  if (!first.ok && !first.broken.length) return first;
  if (sheetPictures.length < 2) {
    return { ...first, ok: false, faults: [...first.faults,
      'cheap look: no case sheet pictures to compare with'] };
  }
  let costUsd = first.costUsd;
  let broken = first.broken;
  if (broken.length) {
    const second = await confirm({ ask, model, pictures, broken,
      sheets: sheetPictures });
    costUsd += second.cost;
    broken = second.broken;
  }
  const both = await whole({ ask, model, work: pictures[0],
    sheets: sheetPictures });
  costUsd += both.cost;
  const why = both.below ? [`cheap look: clearly below the cases for two `
    + `readers: ${both.readers.flatMap((r) => r.why).join('; ')}`] : [];
  return { ok: !broken.length && !both.below, broken,
    remarks: first.remarks, whole: both, costUsd,
    calls: first.calls + both.readers.length + (first.broken.length ? 1 : 0),
    faults: [...broken.map(faultText), ...why] };
}
