// The exact corrections of a returned website copy (22 December). A
// reviewer mostly says the very words: they are put in the text as they
// are, wherever it stands, code-made parts included, and nothing else
// moves. Only a point that needs new writing goes on to a writer.
import { AMENDMENT } from './site-client-words.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { pluralOnly } from './site-legal-language.mjs';
import { copyFaults, faultLines } from './site-copy-gates.mjs';
import { LEGAL, slugOf } from './site-facts.mjs';
import { splitPage } from './site-gate-lines.mjs';
import { listed } from './site-copy-points.mjs';
import { pageFaults } from './site-return-page.mjs';
import { edited, editable, sameEnglish, textAt, timesIn, newAddress } from
  './site-edit-table.mjs';
import { seatRepaired } from './site-seat.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const ARABIC = /[\u0600-\u06FF]/;

export const editRules = (brand) => 'Reviewers returned a UAE business '
  + 'website\'s '
  + 'copy. TEXTS lists every text you may correct with its address. '
  + 'Answer each point with the smallest edits that settle it wholly. '
  + 'Use the reviewer\'s own words where they give them, exactly. Where '
  + 'they give none and a short correction settles it, write it: from the '
  + 'texts only, no new fact, the Arabic Modern Standard, the reader in '
  + 'the plural, names in Latin letters. Correct every text the point '
  + 'reaches, both languages where the meaning changes, and a claim or '
  + 'button that quotes the text. An edit is {"point","at","from","to"}: '
  + '`from` is copied exactly from the text at that address and stands in '
  + 'it once. A legal page\'s own text belongs to the client and is only '
  + 'proposed: {"point","page","language","from","to"} with page "privacy" '
  + 'or "terms", language "english" or "arabic", `from` a whole sentence '
  + 'or heading of LEGAL and `to` the same words in the plural. A point '
  + 'that needs a passage written anew goes in `write`; one only the '
  + 'client or another person can answer goes in `ask`, each with why in '
  + 'one sentence. Our own rules stand above a reviewer\'s wording: the '
  + `brand is always written as the client writes it${brand
    ? ` ("${brand}")` : ''}, and the client's own `
  + 'footer line stays word for word. Where '
  + 'a point asks for words a rule refuses, or for a change to a line of '
  + 'the client\'s, leave the text and put the point in `keep` with the '
  + 'rule as why. Every point is in at least one list. Answer one JSON '
  + 'object {"edits":[],"proposals":[],"write":[{"point","why"}],'
  + '"ask":[{"point","why"}],"keep":[{"point","why"}]}.';

const KINDS = ['edits', 'proposals', 'write', 'ask', 'keep'];

const sentences = (text) => String(text ?? '').split('\n')
  .flatMap((l) => l.replace(/^#+\s*/, '').split(/(?<=[.!?؟])\s+/))
  .map((s) => s.trim()).filter(Boolean);

/** Faults of one edit against the text as it stands. */
function editFaults(f, open, { at, from, to }) {
  const was = open.get(at);
  if (was === undefined) return [`${at}: is no address in TEXTS`];
  if (timesIn(was, from) !== 1) return [`${at}: "${from}" stands in it `
    + `${timesIn(was, from)} times, needs once`];
  if (typeof to !== 'string' || from === to) return [`${at}: no change`];
  // the document's own guard refuses it later, after the paid calls
  if (AMENDMENT.test(to)) return [`${at}: "${to}" names our amendment `
    + 'numbers, which this document never carries: name the source in '
    + 'words, as "the client\'s signed answer on <its subject>"'];
  if (at.startsWith('claimsList')) return [];
  return faultLines(copyFaults({ [at]: to }, f));
}

const filedOf = (f, { page, language }) => sentences(
  f.legal?.[page]?.[language === 'arabic' ? 'ar' : 'en']);

const proposalFaults = (f, p) => {
  if (!filedOf(f, p).includes(p.from)) return [`"${p.from}" is no whole `
    + 'filed sentence or heading'];
  return pluralOnly(p.from, String(p.to)) ? []
    : [`"${p.to}" changes more than the address: only the client may`];
};

const known = (faults) => new Set(faults.map((x) => x.field + x.fault));

/** The faults the edits bring to a page, not those it already had. */
const brought = (f, body, next) => f.pages.filter((p) => !LEGAL.test(p))
  .flatMap((name) => {
    const row = (b) => b.pages.find((p) => p.path === slugOf(name));
    if (!row(body) || row(body) === row(next)) return [];
    const had = known(pageFaults(f, name, row(body)));
    return pageFaults(f, name, row(next))
      .filter((x) => !had.has(x.field + x.fault))
      .map((x) => `${row(next).path} ${x.field}: ${x.fault}`);
  });

export const answerFaults = (f, body, points) => (a) => {
  const open = new Map(editable(body).map((t) => [t.at, t.text]));
  const said = new Set(KINDS.flatMap((k) => list(a[k]).map((x) => x.point)));
  const bad = list(a.edits).flatMap((e) => editFaults(f, open, e));
  const all = [...bad, ...(bad.length ? []
    : brought(f, body, edited(body, list(a.edits)))),
  ...points.filter((p) => !said.has(p.id)).map((p) =>
    `${p.id}: is in no list of the answer`)];
  // a repair may move a point from the edits to the points kept
  const moved = all.length ? [{ field: 'keep', fault: 'answer this list '
    + 'whole again, with every point whose words a rule refuses' }] : [];
  return all.map((fault) => ({ field: 'edits', fault })).concat(moved)
    .concat(list(a.proposals).flatMap((p) => proposalFaults(f, p))
      .map((fault) => ({ field: 'proposals', fault })));
};

/** The answer to the points, a list for each of KINDS. */
export async function exactEdits(ctx, f, body, points, version) {
  const a = await seatRepaired(ctx, { role: 'copywriter',
    step: `edits-v${version}`, system: editRules(f.brand), facts: f,
    task: `[POINTS]\n${listed(points)}\n[END POINTS]\n[TEXTS]\n${
      JSON.stringify(editable(body))}\n[END TEXTS]\n[LEGAL]\n${
      JSON.stringify(f.legal ?? {})}\n[END LEGAL]` },
  answerFaults(f, body, points));
  return Object.fromEntries(KINDS.map((k) => [k, list(a[k])]));
}

/** The proposals of `body` with the new ones, one for each sentence. */
export function withProposals(body, proposals) {
  const had = list(body.legalChanges);
  const fresh = proposals.filter((p) => p.from !== p.to
    && !had.some((h) => h.page === p.page && h.from === p.from))
    .map(({ page, language, from, to }) => ({ page,
      language: language === 'arabic' ? 'ar' : 'en', from, to,
      names: ['plural address'], why: 'language' }));
  return fresh.length ? { ...body, legalChanges: [...had, ...fresh] } : body;
}

/** Gate groups of the Arabic the edits changed: a page line by line, a
 * short text whole. `put(body, lines)` writes the gate's answer back. */
export function editGroups(f, body, edits) {
  const ats = [...new Set(edits.map((e) => e.at))]
    .filter((at) => ARABIC.test(textAt(body, at) ?? '')
      && !at.startsWith('claimsList'));
  return ats.map((at) => {
    const text = textAt(body, at);
    const en = textAt(body, sameEnglish(at));
    const page = at.endsWith('/text/ar/body')
      ? splitPage(text, en ?? '') : null;
    const key = `edit-${at.replace(/\W+/g, '-')}`;
    return { at, key, step: key,
      lines: page?.lines ?? [{ id: 'text', ar: text, en }],
      join: page?.join ?? ((back) => back.find((l) => l.id === 'text').ar),
      check: (back) => back.flatMap((l) =>
        faultLines(copyFaults({ [l.id]: l.ar }, f))) };
  });
}

const FILE = /^exact-edits-v\d+\.json$/;

/** Keeps a version's edits, so parts code makes again keep them too. */
export const keepEdits = (ctx, version, a) => {
  fs.mkdirSync(ctx.cacheDir, { recursive: true });
  writeAtomic(path.join(ctx.cacheDir, `exact-edits-v${version}.json`),
    `${JSON.stringify(a, null, 2)}\n`);
};

/** Every kept edit put into `body` where its old words still stand. */
export function reapplied(ctx, body) {
  if (!fs.existsSync(ctx.cacheDir)) return body;
  const all = fs.readdirSync(ctx.cacheDir).filter((n) => FILE.test(n))
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
    .map((n) => JSON.parse(fs.readFileSync(path.join(ctx.cacheDir, n),
      'utf8')));
  return all.reduce((b, a) => withProposals(edited(b, a.edits
    .map((e) => ({ ...e, at: newAddress(e.at) }))), a.proposals), body);
}
