#!/usr/bin/env node
// Reads the saved viewing answers of a study and lists every one that
// was not of its piece (tools/lib/seen-piece.mjs). No paid call.
//   node tools/viewed-answers.mjs [docs/benchmarks/raw]
// Exit 1 when a refused answer carries no "Do not use" warning.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { unseenReasons } from './lib/seen-piece.mjs';

const num = (s) => Number(String(s).replace(/,/g, ''));

/** Input tokens by piece and pass, from the account's cost log. */
function costRows(text) {
  const rows = new Map();
  let head = null;
  let pass = '';
  for (const line of text.split('\n')) {
    if (line.startsWith('#')) pass = /pass (\d)/i.exec(line)?.[1] ?? pass;
    if (!line.startsWith('|')) continue;
    const c = line.split('|').slice(1, -1).map((x) => x.trim());
    if (/^(piece|call)/i.test(c[0])) head = c.map((x) => x.toLowerCase());
    else if (head && !/^[-: ]*$/.test(c[0])) addRow(rows, head, c, pass);
  }
  return rows;
}

function addRow(rows, head, cells, pass) {
  const row = Object.fromEntries(head.map((h, i) => [h, cells[i]]));
  const id = String(row.piece ?? row.call ?? '').split(' ')[0];
  const tokens = num(row.in ?? row['in tok'] ?? row.input ?? '');
  if (!id || !tokens) return;
  const of = (row.pass ?? '').includes('1') || (!row.pass && pass === '1');
  rows.set(id, [...(rows.get(id) ?? []), { first: of, tokens }]);
}

/** The count in the answer's own file, else in the cost log. */
function tokensOf(text, id, costs) {
  const own = /Usage:\s*([\d,]+)\s*in|tokens in:?\s*([\d,]+)/i.exec(text);
  if (own) return num(own[1] ?? own[2]);
  const first = id.endsWith('-v1');
  const rows = costs.get(id.replace(/-v1$/, '')) ?? [];
  if (rows.length === 1) return rows[0].tokens;
  return rows.filter((r) => r.first === first).at(-1)?.tokens;
}

function pieceOf(p) {
  const type = String(p.type ?? p.media_type).toLowerCase();
  const durationS = p.duration_s ?? 0;
  if (type === 'carousel' || type === '8' || p.slides > 1) {
    return { kind: 'carousel' };
  }
  const film = ['reel', 'video', '2'].includes(type) || durationS > 0;
  return { kind: film ? 'video' : 'still', durationS };
}

/** What the answer says of the piece's format and length. */
export function saidOf(text) {
  const at = /format(?:_and_length|_length|_and_framing)?["*]*\s*:?\s*/i;
  const line = (text.split(at)[1] ?? '').slice(0, 200)
    .split(/\n\s*(?:##|\*\*|- \w+:|"\w+":)/)[0].replace(/\s+/g, ' ');
  const own = /^\W*duration_s\W+([\d.]+)/im.exec(text);
  const mins = /(\d+)\s*min(?:ute)?s?\s*(?:and\s*)?(\d+)\s*s/i.exec(line);
  const secs = /(\d+(?:\.\d+)?)[\s-]*(?:second|sec\b|s\b)/i.exec(line);
  const durationS = Number(own?.[1])
    || (mins ? num(mins[1]) * 60 + num(mins[2]) : Number(secs?.[1] ?? 0));
  return { durationS, film: /\b(video|reel)\b/i.test(line)
    && !/\bstatic\b|\bstill\b|\bimage\b/i.test(line) };
}

function checkAccount(dir) {
  const data = JSON.parse(fs.readFileSync(path.join(dir, 'data.json')));
  const byId = new Map((data.pieces ?? data).map((p) => [p.id, p]));
  const costs = costRows(fs.readFileSync(path.join(dir, 'cost.md'), 'utf8'));
  return fs.readdirSync(path.join(dir, 'gemini')).map((name) => {
    const file = path.join(dir, 'gemini', name);
    const id = name.replace(/\.md$/, '');
    const text = fs.readFileSync(file, 'utf8');
    const piece = byId.get(id.replace(/-v1$/, ''));
    if (!piece) throw new Error(`${file}: no piece in data.json`);
    const tokensIn = tokensOf(text, id, costs);
    if (!tokensIn) throw new Error(`${file}: no input token count`);
    return { id, file, marked: text.includes('**Do not use this answer.**'),
      why: unseenReasons({ tokensIn, piece: pieceOf(piece),
        said: saidOf(text) }) };
  });
}

export function checkAnswers(root) {
  const all = fs.readdirSync(root, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .flatMap((d) => checkAccount(path.join(root, d.name)));
  return { read: all.length, refused: all.filter((a) => a.why.length > 0) };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const out = checkAnswers(process.argv[2] ?? 'docs/benchmarks/raw');
  for (const r of out.refused) {
    console.log(`${r.marked ? 'marked' : 'UNMARKED'} ${r.file}: `
      + r.why.join('; '));
  }
  console.log(`${out.read} answers read, ${out.refused.length} refused`);
  process.exitCode = out.refused.some((r) => !r.marked) ? 1 : 0;
}
