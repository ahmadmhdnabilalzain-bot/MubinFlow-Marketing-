// The Arabic gate as the website documents call it (W-SITE-DOCS). The
// gate's writer answers one line per id, so a page goes to it one line
// each and is put together here, its "#", "##", "---" and blank lines
// kept by code. An approved answer is kept on disk: a restart pays the
// two Arabic seats nothing twice.
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { keyOf } from './site-seat.mjs';

const ARABIC = /[\u0600-\u06FF]/;
const MARK = /^\s*(?:(?:#{1,3}|[-*])\s+)?/;

const QUOTED = 'Quoted in our style sheet as a term never to be used. '
  + 'Not copy: keep it exactly, correct only a misspelling. Meaning: ';
/** Alef, ya and ta marbuta variants and vowel marks are spelling. */
const skeleton = (t) => String(t).trim().replace(/[\u064B-\u0652]/g, '')
  .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');

const asSent = ({ quoted, ...l }) => (quoted
  ? { ...l, en: `${QUOTED}${l.en ?? ''}` } : l);

/** One gate call for `lines`; a quoted term replaced is left out. */
async function ask(ctx, lines, step) {
  const known = lines.filter((l) => l.quoted).map((l) => l.ar);
  const r = await ctx.pageGate(lines.map(asSent), step, { known });
  if (!r.approved) throw new Error(`${step}: held by the Arabic gate: ${
    r.heldBecause ?? 'not approved'}`);
  const back = new Map((r.lines ?? lines).map((l) => [l.id, l.ar]));
  // a line the gate dropped stays dropped: the check must see it
  return lines.filter((l) => back.has(l.id)).map((l) => ({ ...l,
    ar: back.get(l.id),
    replaced: l.quoted && skeleton(back.get(l.id)) !== skeleton(l.ar) }));
}

/** The ids a fault names: "id: ..." or "line id ...". */
const named = (faults, lines) => lines.filter((l) => faults.some((f) =>
  f.startsWith(`${l.id}:`) || f.startsWith(`line ${l.id} `)));

/** A broken line falls back to its own text and is asked again alone;
 * the other lines keep their pass. */
async function held(ctx, step, lines, check) {
  const first = await ask(ctx, lines, step);
  const clean = (rows) => rows.map(({ quoted, replaced, ...l }) => l);
  const faults = check(clean(first));
  const broken = lines.filter((l) => first.some((x) => x.id === l.id
    && x.replaced) || !first.some((x) => x.id === l.id)
    || named(faults, lines).includes(l));
  if (broken.length === 0) return { out: clean(first), faults };
  const again = new Map((await ask(ctx, broken, step))
    .map((l) => [l.id, l]));
  const had = new Map(first.map((l) => [l.id, l]));
  const out = clean(lines.map((l) => again.get(l.id) ?? had.get(l.id))
    .filter(Boolean));
  const lost = [...again.values()].filter((l) => l.replaced)
    .map((l) => `line ${l.id} was replaced`);
  return { out, faults: [...lost, ...check(out)] };
}

/** The gate's lines for `lines`, kept once they pass `check`. A line
 * marked `quoted` is a term, not copy. */
export async function gateOnce(ctx, step, lines, check = () => []) {
  const file = path.join(ctx.cacheDir,
    `gate-${step}-${keyOf(JSON.stringify(lines))}.json`);
  ctx.gateRecords?.add(path.basename(file, '.json'));
  if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, 'utf8'));
  const { out, faults } = await held(ctx, step, lines, check);
  if (faults.length > 0) throw new Error(`${step}: the Arabic gate's `
    + `rewrite broke the page: ${faults.join('; ')}`);
  fs.mkdirSync(ctx.cacheDir, { recursive: true });
  writeAtomic(file, `${JSON.stringify(out, null, 2)}
`);
  return out;
}

const textLines = (text) => String(text).split('\n')
  .map((raw, at) => ({ at, mark: MARK.exec(raw)[0],
    text: raw.replace(MARK, '').trim() }));

/** A page's Arabic as gate lines, and how to put the answer back. */
export function splitPage(arabic, english) {
  const rows = textLines(arabic);
  const en = textLines(english).filter((r) => r.text);
  const ar = rows.filter((r) => r.text);
  const sent = rows.filter((r) => ARABIC.test(r.text));
  const lines = sent.map((r) => ({ id: `arabic-${r.at}`, ar: r.text,
    en: en.length === ar.length ? en[ar.indexOf(r)].text : undefined }));
  const join = (back) => {
    const by = new Map(back.map((l) => [l.id, l.ar]));
    const out = String(arabic).split('\n');
    for (const r of sent) {
      const said = String(by.get(`arabic-${r.at}`) ?? r.text);
      out[r.at] = `${r.mark}${said.replace(MARK, '').trim()}`;
    }
    return out.join('\n');
  };
  return { lines, join };
}
