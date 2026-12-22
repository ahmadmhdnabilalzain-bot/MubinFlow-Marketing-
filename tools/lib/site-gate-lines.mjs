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

const recordFile = (ctx, step, lines) => {
  const file = path.join(ctx.cacheDir,
    `gate-${step}-${keyOf(JSON.stringify(lines))}.json`);
  ctx.gateRecords?.add(path.basename(file, '.json'));
  return file;
};
const read = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const keep = (ctx, file, lines) => {
  fs.mkdirSync(ctx.cacheDir, { recursive: true });
  writeAtomic(file, `${JSON.stringify(lines, null, 2)}\n`);
};

/** One paid gate call; throws when held or when `check` finds faults. */
async function asked(ctx, step, lines, check) {
  const r = await ctx.pageGate(lines, step);
  if (!r.approved) throw new Error(`${step}: held by the Arabic gate: ${
    r.heldBecause ?? 'not approved'}`);
  const out = r.lines ?? lines;
  const bad = check(out);
  if (bad.length > 0) throw new Error(`${step}: the Arabic gate's `
    + `rewrite broke the page: ${bad.join('; ')}`);
  return out;
}

/** The gate's lines for `lines`, kept once they pass `check`. */
export async function gateOnce(ctx, step, lines, check = () => []) {
  const file = recordFile(ctx, step, lines);
  if (fs.existsSync(file)) return read(file);
  const out = await asked(ctx, step, lines, check);
  keep(ctx, file, out);
  return out;
}

const own = (all, { key }) => all.filter((l) => l.id.startsWith(`${key}.`))
  .map((l) => ({ ...l, id: l.id.slice(key.length + 1) }));

/** Several texts in one gate call: a gate call costs far more than a
 * line, so pages share one. `groups`: [{ key, step, lines, check }],
 * each kept by its own text, so only what changed is sent again. The
 * answer is a Map of each key to its lines. */
export async function gateGroups(ctx, step, groups) {
  const filed = groups.map((g) => ({ ...g,
    file: recordFile(ctx, g.step, g.lines) }));
  const due = filed.filter((g) => !fs.existsSync(g.file));
  if (due.length > 0) {
    const sent = due.flatMap((g) => g.lines
      .map((l) => ({ ...l, id: `${g.key}.${l.id}` })));
    const out = await asked(ctx, step, sent, (back) => due.flatMap((g) =>
      g.check(own(back, g)).map((fault) => `${g.key}: ${fault}`)));
    for (const g of due) keep(ctx, g.file, own(out, g));
  }
  return new Map(filed.map((g) => [g.key, read(g.file)]));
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
