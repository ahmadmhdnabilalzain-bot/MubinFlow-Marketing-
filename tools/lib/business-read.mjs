// Check `business-read`: a role pack's SKILL.md links the business read.
import { problem } from './util.mjs';
import { extractLinks } from './links.mjs';

const TARGET = /(^|\/)industry-playbooks\/know-the-business\.md(#.*)?$/;

export function checkBusinessRead(ctx) {
  if (ctx.cfg.kind !== 'role') return [];
  const skill = ctx.md.find((f) => f.rel === 'SKILL.md');
  if (!skill) return [];
  if (extractLinks(skill.lines).some((l) => TARGET.test(l.target))) return [];
  return [problem('business-read', ctx.show('SKILL.md'), null,
    'SKILL.md must link industry-playbooks/know-the-business.md')];
}

/** 4jz: no production artifact without a signed, current business read.
 * `read`: { file, version, writtenBy, signedBy }; `current`: the
 * version of the business read section in the order file. */
export function businessReadProblems(step, read, current) {
  if (!read?.file) return [`${step}: no business read; no work`];
  if (!read.signedBy || read.signedBy === read.writtenBy) {
    return [`${step}: the business read is not signed`];
  }
  return Number.isInteger(current) && !(read.version >= current)
    ? [`${step}: the business read is stale (v${read.version}, the ` +
      `order is at v${current})`] : [];
}

const RESERVED = ['money', 'real-people', 'live-data', 'legal'];
const CHOICE = new RegExp('\\b(tagline|slogan|headline|wording|copy|' +
  'colou?rs?|palette|fonts?|typeface|layout|logo|design|concept|route|' +
  'picture|hero|style|which (one|option|route|version))\\b', 'i');

/** 4ik: a question that asks the OWNER to choose copy or design is
 * flagged and refused (the creative director decides). Questions to
 * a client, or on money, real people, live data or legal facts, are
 * not touched. */
export function ownerQuestionProblems(q) {
  if (q?.to !== 'owner' || RESERVED.includes(q.kind)) return [];
  const choice = ['copy', 'design'].includes(q.kind) ||
    CHOICE.test(q.text ?? '');
  return choice ? [`owner question refused, a copy or design choice ` +
    `(the creative director decides): ${q.text}`] : [];
}
