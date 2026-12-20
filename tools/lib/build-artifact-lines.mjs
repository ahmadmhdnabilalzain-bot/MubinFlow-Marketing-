// The artifact sections of "Your role": what an agent produces (who
// reviews and signs it, what it needs first, who receives it, whether
// it is released) and what else it handles. Written from the org data;
// rule R16 sets the hand-off row.
import { wrap } from './build-wrap.mjs';

export const code = (id) => `\`${id}\``;
export const list = (ids = []) => (ids.length
  ? ids.map(code).join(', ') : 'none');
export const bullet = (text, depth = 0) => wrap(text,
  `${'  '.repeat(depth)}- `);
export const everyone = (c) => c === 'all'
  || (c ?? []).includes('all');

// One Hand-off row for each consumer; one row to "all" when every
// agent is a consumer.
function handsOff(consumers) {
  return everyone(consumers)
    ? 'hands off to: every agent (one Hand-off row, `to` "all", '
      + 'and no other)'
    : `hands off to: ${list(consumers)} (one Hand-off row for `
      + 'each, and no other; the signer and reviewers are reached '
      + 'by the sign-off route, not a Hand-off row)';
}

function need(n) {
  const bits = [n.status];
  if (n.version) bits.push(n.version);
  if (n.clientApproved) bits.push('client approved');
  return `${code(n.artifact)} (${bits.join(', ')})`;
}

function needs(e) {
  const out = [];
  const group = (label, rows) => rows?.length
    && out.push(`${label}${rows.map(need).join('; ')}`);
  group('needs first: ', e.needs);
  group('needs first for v2: ', e.needsV2);
  for (const n of e.needsWhen ?? []) {
    out.push(`needs first when ${n.when}: ${need(n)}`);
  }
  if (out.length === 0) out.push('needs first: nothing');
  return out;
}

// What follows from an artifact: who receives it, what it feeds.
function afterLines(a, e) {
  const out = [handsOff(a.consumers), `feeds: ${list(e.feeds)}`];
  if (e.versions?.length) out.push(`versions: ${e.versions.join('; ')}`);
  if (!e.release) {
    out.push('released: no, this kind of document is never released');
  } else if (e.releasedBy === 'show') {
    out.push('released: yes, by being shown to the client; no person\'s'
      + ' gesture is needed');
  } else if (e.releasedBy === 'agent') {
    out.push(`released: yes, by the ${code(e.releaseSeat)} seat; no person`
      + ' of ours is waited for');
  } else {
    out.push('released: yes, by the client\'s own release');
  }
  return out;
}

function producedLines(a, life) {
  const e = life[a.id] ?? {};
  const sign = a.signOff ? code(a.signOff) : 'none';
  const lines = bullet(`${code(a.id)}: ${a.name}`);
  const sub = [
    `stage ${a.stage}; cadence ${e.cadence ?? 'unknown'}`,
    `reviewed by: ${list(a.reviewers)}`,
    `signed off by: ${sign}`,
  ];
  if (a.approval) {
    sub.push(`approved by: ${code(a.approval.by)} when ${a.approval.when}`);
  }
  sub.push(`client approval: ${e.clientApproval ?? 'unknown'}`, ...needs(e));
  sub.push(...afterLines(a, e));
  for (const s of sub) lines.push(...bullet(s, 1));
  return lines;
}

const names = (arts) => arts.map((a) => a.id);
const has = (v, id) => everyone(v) || (v ?? []).includes(id);

export function artifactsSection(id, arts, life) {
  const mine = arts.filter((a) => a.producer === id);
  const lines = ['### Artifacts you produce', ''];
  if (mine.length === 0) lines.push('You produce none.');
  for (const a of mine) lines.push(...producedLines(a, life));
  const rows = [
    ['consume', arts.filter((a) => has(a.consumers, id))],
    ['review', arts.filter((a) => (a.reviewers ?? []).includes(id))],
    ['sign off', arts.filter((a) => a.signOff === id)],
    ['approve', arts.filter((a) => a.approval?.by === id)],
  ];
  lines.push('', '### What else you handle', '');
  for (const [verb, rs] of rows) {
    lines.push(...bullet(`You ${verb}: ${list(names(rs))}.`));
  }
  return lines;
}
