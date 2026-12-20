// A proof record of our own site (reviews, awards, press), per
// skills/seo-specialist/playbooks/reviews-capture-display.md. A record
// is shown only when it is complete; an empty wall is correct until
// delivered work earns one.
const DAY = 86400000;
export const KINDS = ['review', 'award', 'press'];
const NEED = ['kind', 'source', 'date', 'link', 'consent', 'language'];

/** Problems of a list of proof records at time `now`. */
export function checkProofWall(records, now) {
  const e = [];
  records.forEach((r, i) => {
    const n = `proof ${i + 1}`;
    for (const k of NEED) if (!String(r[k] ?? '').trim()) {
      e.push(`${n}: no ${k}`);
    }
    if (r.kind && !KINDS.includes(r.kind)) e.push(`${n}: kind ${r.kind}`);
    if (r.link && !/^https:\/\//.test(r.link)) e.push(`${n}: link not https`);
    if (r.language && !['en', 'ar'].includes(r.language)) {
      e.push(`${n}: language ${r.language}`);
    }
    const d = Date.parse(r.date);
    if (r.date && Number.isNaN(d)) e.push(`${n}: date does not parse`);
    else if (d > now) e.push(`${n}: dated in the future`);
    else if (now - d > 730 * DAY && !r.rechecked) {
      e.push(`${n}: older than 24 months and not re-checked`);
    }
    if (r.kind === 'review' && !(r.count > 0)) e.push(`${n}: no count`);
  });
  return e;
}
