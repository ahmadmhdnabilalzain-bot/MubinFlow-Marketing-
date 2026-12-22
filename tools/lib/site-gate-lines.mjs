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

/** The gate's lines for `lines`, kept once they pass `check`. */
export async function gateOnce(ctx, step, lines, check = () => []) {
  const file = path.join(ctx.cacheDir,
    `gate-${step}-${keyOf(JSON.stringify(lines))}.json`);
  ctx.gateRecords?.add(path.basename(file, '.json'));
  if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, 'utf8'));
  const r = await ctx.pageGate(lines, step);
  if (!r.approved) throw new Error(`${step}: held by the Arabic gate: ${
    r.heldBecause ?? 'not approved'}`);
  const out = r.lines ?? lines;
  const bad = check(out);
  if (bad.length > 0) throw new Error(`${step}: the Arabic gate's `
    + `rewrite broke the page: ${bad.join('; ')}`);
  fs.mkdirSync(ctx.cacheDir, { recursive: true });
  writeAtomic(file, `${JSON.stringify(out, null, 2)}\n`);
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
