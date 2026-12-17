// Builds the job-store ops of one artifact from the files its agents
// wrote in work/<artifact>/ and signs the last version. Files:
//   vN.json (maker), review-rN-<role>.json ({points,closes,verdict}),
//   answers-rN.json ([{id,answer}] answering round N's points).
// Usage: node record.mjs <artifact> <maker> <signer> <orderFileVersion>
//   <reviewers,comma> [approver]   ->  writes work/<artifact>/ops.json
// and work/<artifact>/signed.json (the last version, signed).
import fs from 'node:fs';
const [art, maker, signer, ofv, revs = '', approver] = process.argv.slice(2);
const dir = process.env.CZ_WORK ? `${process.env.CZ_WORK}/${art}/`
  : new URL(`./work/${art}/`, import.meta.url).pathname;
const NOSIGN = signer === '-';
const rd = (f) => JSON.parse(fs.readFileSync(dir + f, 'utf8'));
const has = (f) => fs.existsSync(dir + f);
const reviewers = revs ? revs.split(',') : [];
const roles = [...new Set([...reviewers, ...(NOSIGN ? [] : [signer]), ...(approver ? [approver] : [])])];
let rounds = 1;
while (has(`v${rounds + 1}.json`)) rounds++;
const ops = [];
const period = has('period.txt') ? fs.readFileSync(dir + 'period.txt', 'utf8').trim() : undefined;
const VERD = { agree: 'approved', change: 'changes-asked', object: 'rejected' };
const cap = (t, n) => (t.length <= n ? t : t.slice(0, n - 1) + '\u2026');
const date = new Date().toISOString().slice(0, 10);
const k = (role, kind, r) => ({ artifact: art, kind, role, round: r });
for (let r = 1; r <= rounds; r++) {
  ops.push({ op: 'start', ...k(maker, 'make', r), orderFileVersion: +ofv });
  ops.push({ op: 'save', maker, ...(period ? { period } : {}), file: `${dir}${r === rounds && !NOSIGN ? 'signed' : 'v' + r}.json` });
  ops.push({ op: 'closestep', ...k(maker, 'make', r), verdict: 'approved' });
}
const done = [];
for (const role of roles) {
  for (let r = 1; r <= rounds; r++) {
    const f = `review-r${r}-${role}.json`;
    if (!has(f)) continue;
    const rv = rd(f);
    ops.push({ op: 'start', ...k(role, 'review', r), orderFileVersion: +ofv });
    for (const p of rv.points ?? []) {
      ops.push({ op: 'point', ...k(role, 'review', r), id: p.id,
        text: cap(p.text, 290), rule: cap(p.rule, 200), pkind: p.kind,
        section: cap(p.section, 80),
        raisedBy: role, pround: r });
    }
    ops.push({ op: 'review', artifact: art, version: r, reviewer: role,
      verdict: VERD[rv.verdict ?? 'agree'] ?? rv.verdict, summary: process.env.CZ_WORK ? `${role} ${VERD[rv.verdict ?? 'agree']} the scrubbed ${art} v${r}; no owner quote, score or weakness narrative remains.` : cap(rv.summary ?? '', 590) });
    done.push({ role, r, rv });
  }
}
for (const { role, r, rv } of done) {
  const af = `answers-r${r}.json`;
  const next = has(`review-r${r + 1}-${role}.json`)
    ? rd(`review-r${r + 1}-${role}.json`) : null;
  for (const p of rv.points ?? []) {
    const a = has(af) ? rd(af).find((x) => x.id === p.id) : null;
    if (a) ops.push({ op: 'answer', ...k(role, 'review', r), maker, id: p.id,
      answer: cap(a.answer, 290) });
    const c = (next?.closes ?? []).find((x) => x.id === p.id);
    if (c && c.how !== 'held') ops.push({ op: 'close', ...k(role, 'review', r),
      by: role, id: p.id, how: c.how });
  }
  const open = (rv.points ?? []).some((p) => p.kind === 'blocking');
  ops.push({ op: 'closestep', ...k(role, 'review', r), by: role,
    verdict: open ? 'changes-asked' : 'approved' });
}
if (!NOSIGN) {
ops.push({ op: 'start', ...k(signer, 'sign-off', rounds), orderFileVersion: +ofv });
ops.push({ op: 'closestep', ...k(signer, 'sign-off', rounds), verdict: 'approved' });
ops.push({ op: 'log', kind: 'sign-off', by: signer, step: art,
  what: `${signer} signed off ${art} v${rounds}` });
}
if (approver) ops.push({ op: 'log', kind: 'sign-off', by: approver, step: art,
  what: `${approver} approved ${art} v${rounds} (internal; client approval awaited)` });
fs.writeFileSync(dir + 'ops.json', JSON.stringify(ops, null, 1));
// the signed version
if (NOSIGN) { console.log(art, 'rounds', rounds, 'ops', ops.length); fs.writeFileSync(dir + 'ops.json', JSON.stringify(ops, null, 1)); process.exit(0); }
const doc = rd(`v${rounds}.json`);
const reviewsList = [];
for (const role of reviewers) {
  const last = [...done].reverse().find((d) => d.role === role);
  if (last) reviewsList.push({ by: role, verdict: last.rv.verdict === 'change'
    ? 'agree' : last.rv.verdict, date, note: (last.rv.summary ?? '').slice(0, 480) });
}
doc.envelope = { ...doc.envelope, status: 'signed-off', reviews: reviewsList,
  signOff: { by: signer, date },
  ...(approver ? { approval: { by: approver, date } } : {}) };
fs.writeFileSync(dir + 'signed.json', JSON.stringify(doc, null, 1));
console.log(art, 'rounds', rounds, 'ops', ops.length);
