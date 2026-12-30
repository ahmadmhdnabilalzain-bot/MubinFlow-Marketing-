// The interface beat (LEDGER 4oa, 4nh): a rival's agent-facing piece (a
// manifest, a guide, a tool list, a registry) is read beside ours,
// made by the real server, and judged blind to order by the seat
// of the web developer's pack. A row moves to ours only on a verdict
// file whose outcome is "ours". Pure parts live here; tools/
// interface-beat.mjs runs the paid call.
import { aloneOf, unlabelled }
  from './strict-answer.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { flat, urlOf } from './horizonx-catalogue.mjs';
import { readHeld } from './references.mjs';
import { openRuled } from './talk-state.mjs';
import { verdictCounts, voidReason } from './verdict-void.mjs';

export const MAX_CHARS = 24000;

/** Names of the rival and of ours, hidden from the judge. */
export const mask = (t) => t.replace(/horizonx\.so/gi, 'service.example')
  .replace(/HorizonX/gi, 'the service');

/** At most `max` characters: the head, and the tail when it is cut. */
export function clip(text, max = MAX_CHARS) {
  if (text.length <= max) return text;
  const head = Math.floor(max * 0.7);
  return `${text.slice(0, head)}\n[... ${text.length - max} characters `
    + `cut ...]\n${text.slice(text.length - (max - head))}`;
}

const claimText = (r) => [flat(r.quote), r.tool ? `tool: ${r.tool}` : '',
  ...(r.inputs ?? []).map((i) => `input: ${i}`)].filter(Boolean).join('\n');

/** The rival side as text: held files, claim quotes, excerpts. */
export function rivalText(root, spec, claims) {
  const parts = [];
  for (const f of spec.files ?? []) {
    parts.push(`=== ${path.basename(f)} ===\n${
      readHeld(root, f).toString('utf8')}`);
  }
  for (const e of spec.excerpts ?? []) {
    const t = readHeld(root, e.file).toString('utf8');
    const at = Math.max(0, t.indexOf(e.around) - 100);
    parts.push(`=== excerpt of ${path.basename(e.file)} ===\n${
      t.slice(at, at + (e.chars ?? 1200))}`);
  }
  for (const id of spec.claims ?? []) {
    const c = claims.get(id);
    if (!c) throw new Error(`no claim row ${id}`);
    parts.push(`=== claim ${id} ===\n${claimText(c)}`);
  }
  if (!parts.length) throw new Error('a rival side with nothing in it');
  return mask(clip(parts.join('\n\n')));
}

export function judgePrompt({ what, a, b }) {
  return [`Two versions, A and B, of the same piece of an agent-facing `
    + `interface for a library of web assets. ${what}`, 'Judge as the '
    + 'developer of the coding agent that must use it: which gives the '
    + 'agent (or the person setting it up) the more complete, accurate '
    + 'and directly usable result? Ignore host names and whether a '
    + 'service is publicly deployed (a loopback address is a placeholder '
    + 'for wherever the owner deploys, not a defect); judge what the '
    + 'text lets an agent do. Each version describes its own service: do '
    + 'not mark one down for lacking paths, plans or features that exist '
    + 'only in the other, only for what an agent would need from it. '
    + 'Score each 0 to 10 for completeness (what it says and gives, '
    + 'with controls and inputs), accuracy, and ready-to-use steps.',
  'Answer with one JSON object and nothing else: {"winner":"A"|"B"|'
    + '"tie","scoreA":n,"scoreB":n,"missingInA":[strings],'
    + '"missingInB":[strings],"reason":"one or two sentences"}.',
  `=== A ===\n${a}`, `=== B ===\n${b}`].join('\n\n');
}

/** The judge's JSON, checked; throws on anything else. */
export function parseJudgement(text) {
  const m = aloneOf(unlabelled(text));
  if (!m) throw new Error('the judge did not answer with JSON');
  const j = m;
  const ok = (n) => Number.isFinite(n) && n >= 0 && n <= 10;
  if (!['A', 'B', 'tie'].includes(j.winner) || !ok(j.scoreA)
    || !ok(j.scoreB) || !Array.isArray(j.missingInA)
    || !Array.isArray(j.missingInB) || typeof j.reason !== 'string') {
    throw new Error(`the judge's JSON is not in the shape: ${m[0]}`);
  }
  const lead = j.winner === 'tie' ? 0 : (j.winner === 'A' ? 1 : -1);
  if (Math.sign(j.scoreA - j.scoreB) !== lead) {
    throw new Error('the judge named a winner its scores do not back');
  }
  return j;
}

/** One round turned from A/B back into ours and the rival's. */
export function unmask(j, oursIsA) {
  const own = oursIsA ? 'A' : 'B';
  return { outcome: j.winner === 'tie' ? 'tie'
    : (j.winner === own ? 'ours' : 'rival'),
  ours: oursIsA ? j.scoreA : j.scoreB,
  rival: oursIsA ? j.scoreB : j.scoreA,
  oursLacks: oursIsA ? j.missingInA : j.missingInB,
  rivalLacks: oursIsA ? j.missingInB : j.missingInA, reason: j.reason };
}

/** Ours wins only when it wins every round; a loss anywhere is a
 * loss, else any tie is a tie. */
export function overall(rounds) {
  if (rounds.length < 2) throw new Error('a verdict needs two rounds, '
    + 'one in each order');
  const os = rounds.map((r) => r.outcome);
  if (os.every((o) => o === 'ours')) return 'ours';
  return os.includes('rival') ? 'rival' : 'tie';
}

/** Rows of the catalogue a pair names: "claim-n" by id, else by URL
 * (rows without an id only). */
export function pairRows(parts, refs) {
  const all = Object.values(parts).flat();
  return refs.map((ref) => {
    const hits = all.filter((r) => ref.startsWith('claim-')
      ? r.id === ref : (!r.id && urlOf(r) === ref));
    if (hits.length !== 1) throw new Error(
      `${ref}: ${hits.length} rows match, need exactly one`);
    return hits[0];
  });
}

/** Problems with a verdict file named by a row: it must exist and
 * say "ours" from two rounds. */
export function verdictProblems(root, file) {
  const abs = path.join(root, file);
  if (!fs.existsSync(abs)) return [`${file}: no verdict file`];
  const v = JSON.parse(fs.readFileSync(abs, 'utf8'));
  const bad = [];
  if (v.outcome !== 'ours') bad.push(`${file}: outcome ${v.outcome}`);
  if (!verdictCounts({ at: v.date })) {
    bad.push(`${file}: made before the cut or undated (4op)`);
  }
  if (openRuled(v.talks)) bad.push(`${file}: its ruled talk is not settled`);
  if (v.rounds?.length < 2) bad.push(`${file}: fewer than two rounds`);
  else if (overall(v.rounds) !== v.outcome) {
    bad.push(`${file}: outcome does not follow from its rounds`);
  }
  return bad;
}

/** A pair from org/interface-pairs.json with every wrapped string
 * joined (long strings are stored as arrays of lines). */
export function normalisePair(p) {
  const f = (x) => flat(x);
  return { id: f(p.id), what: f(p.what), rows: p.rows.map(f),
    rival: { files: (p.rival.files ?? []).map(f),
      claims: (p.rival.claims ?? []).map(f),
      excerpts: (p.rival.excerpts ?? []).map((e) => ({ ...e,
        file: f(e.file), around: f(e.around) })) },
    files: (p.files ?? []).map(f),
    ours: p.ours.http ? { http: p.ours.http.map(f) } : p.ours };
}

/** Every held file a set of pairs reads on the rival side. */
export const rivalFiles = (pairs) => [...new Set(pairs.flatMap(
  (p) => [...p.rival.files, ...p.rival.excerpts.map((e) => e.file)]))];

/** The verdict file of a pair, from the repository root. */
export const verdictPath = (id) => `lab/w-gap-mcp/verdicts/${id}.json`;

/** Which side is A in each of the two rounds: one order chosen by the
 * shuffle, the other its opposite. */
export function orders(shuffle) {
  const first = shuffle([true, false])[0];
  return [first, !first];
}

const wrap = (s, w = 62) => {
  const out = [];
  for (let t = s; ; t = t.slice(w)) {
    if (t.length <= w) return [...out, t];
    out.push(t.slice(0, w));
  }
};
const lines = (s) => (s.length <= 62 ? s : wrap(s));

/** One row after its pair's verdict: ours (gap dropped, the code files
 * and the verdict named) or still a gap with the scores and the next
 * change written into it. `v` is the verdict file's content. */
export function rowAfter(row, pair, v) {
  const r = structuredClone(row);
  const live = verdictCounts({ at: v.date });
  const open = openRuled(v.talks);
  if (v.outcome === 'ours' && live && !open) {
    const keep = (r.ours ?? []).map(flat);
    r.ours = [...new Set([...keep, ...pair.files, verdictPath(pair.id)])];
    delete r.gap;
    return r;
  }
  const last = v.rounds.at(-1);
  const day = String(v.date ?? 'undated').slice(0, 10);
  const sc = `${v.outcome}: ours ${v.rounds.map((x) => x.ours).join('/')}`
    + ` vs ${v.rounds.map((x) => x.rival).join('/')} (${day})`;
  r.gap = { ...r.gap, verdict: lines(verdictPath(pair.id)),
    scores: lines(sc), next: lines(last.oursLacks.slice(0, 3).join('; ')
      || last.reason) };
  if (!live) {
    const keep = (r.ours ?? []).map(flat).filter((f) => f
      !== verdictPath(pair.id));
    if (keep.length > 0) r.ours = keep; else delete r.ours;
    r.gap.history = [flat(r.gap.verdict)];
    delete r.gap.verdict;
    r.gap.reason = voidReason({ outcome: v.outcome, at: v.date },
      row.gap?.reason ?? []);
    r.gap.rejudge = 'not judged (4op)';
  }
  return r;
}
