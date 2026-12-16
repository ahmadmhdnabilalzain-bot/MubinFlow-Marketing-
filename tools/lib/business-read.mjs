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
