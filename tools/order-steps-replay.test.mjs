// Every step our two orders recorded opens the guides of its own work
// (LEDGER 4zx, 4zt): replayed by step and role alone, none by the
// role's nearest action. A new step with no row fails here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { actionsFor } from './lib/action-steps.mjs';
import { forCall, ROOT } from './lib/actions.mjs';

const FILES = {
  'mubinflow-ae-site': ['jobs/internal/INT-mubinflow-ae-site/usage.jsonl',
    'jobs/mubinflow-ae-site/internal/INT-mubinflow-ae-site/usage.jsonl'],
  'mubinflow-social-1': ['jobs/mubinflow-social-1/work/jobs/internal/'
    + 'INT-social-mubinflow-social-1/usage.jsonl'],
};

// the craft of each group of steps: the first row that matches
const CRAFT = [
  [/^answers-website-copy|^website-copy|^field-/, ['web-copy']],
  [/^answers-(\S+?)-v\d/, [/^doc-/]],
  [/^(home|faq|turns|first-screen|contact-form|revise|route|edits)/,
    ['web-copy']],
  [/^legal-/, ['legal-page']],
  [/^gloss/, ['web-copy', 'arabic-wording']],
  [/^(sheet-|arabic-brand-sheet)/, [/arabic/]],
  [/^arabic-headlines/, ['arabic-wording', 'headline-hook']],
  [/^website-design-render/, [/picture/]],
  [/^website-design/, ['page-layout', 'colour-type']],
  [/^website-visuals/, ['picture-place']],
  [/^website-build-system/, ['design-system']],
  [/^website-build/, ['page-layout']],
  [/^(website-concept|concept-)/, [/concept|page-layout/]],
  [/^council/, [/concept|strategy|page-layout/]],
  [/^measurement-plan/, ['tracking-plan']],
  [/^website-brief/, ['strategy']],
  [/^(client-brief|business-read)/, [/client-question/]],
  [/^assessment-/, [/^(judge:)?doc-/]],
  [/^(start|reply|upload|show|read-file|review|confirm|handover|reopen)$/,
    [/client-question/]],
  [/^client-talk/, ['client-message']],
  [/^(cards-preview|card-preview)/, [/picture|page-layout/]],
  [/^screen-choice/, ['app-screen']],
  [/^(bar-|build-match)/, [/page-layout/]],
  [/^screen-choice/, [/app-screen/]],
  [/^social-(write|repair|revise|seat)/, ['caption']],
  [/^social-ideas/, ['campaign-ideas']],
  [/^social-buyer/, [/buyer-reading/]],
  [/^social-stranger/, [/stranger-reading/]],
  [/^social-design/, ['colour-type']],
  [/^social-(direct|lock|picture|people|monitors)|^p3/,
    [/picture|film|carousel|app-screen/]],
];

export function recorded(files = FILES, root = ROOT) {
  const seen = new Map();
  for (const [order, list] of Object.entries(files)) {
    for (const f of list) {
      for (const line of fs.readFileSync(path.join(root, f), 'utf8')
        .split('\n').filter(Boolean)) {
        const l = JSON.parse(line);
        if (l.outcome !== 'ok') continue;
        seen.set(`${order}|${l.step}|${l.role}`,
          { order, step: l.step, role: l.role });
      }
    }
  }
  return [...seen.values()];
}

/** Why a replayed step is wrong, or ''. */
export function fault(at) {
  const judgedBy = /-review$/.test(at.step) ? 'review' : 'make';
  const { actions, step } = actionsFor([], { ...at, stepKind: judgedBy });
  if (step?.gap) return `${at.step}|${at.role}: no row (nearest action)`;
  const got = forCall({ declared: actions, only: ['arabic-wording'],
    review: step?.judge, step: at.step });
  if (!got.record.opened.length) return `${at.step}|${at.role}: no guide`;
  const want = CRAFT.find(([re]) => re.test(at.step))?.[1];
  if (!want) return `${at.step}|${at.role}: no craft listed for it`;
  const lack = want.filter((w) => !actions.some((a) => (typeof w === 'string'
    ? a.replace('judge:', '') === w : w.test(a))));
  const arabic = at.role === 'arabic-editor'
    && !actions.some((a) => a.includes('arabic'));
  return lack.length || arabic
    ? `${at.step}|${at.role}: ${actions.join(', ')} lacks ${lack}` : '';
}

test('both orders are read', () => {
  const rows = recorded();
  assert.ok(rows.length > 200, String(rows.length));
});

test('every recorded step opens the guides of its own work', () => {
  assert.deepEqual(recorded().map(fault).filter(Boolean), []);
});

test('planted: a new step with no row is found', () => {
  assert.match(fault({ order: 'mubinflow-ae-site', step: 'brand-new-step',
    role: 'copywriter' }), /no row/);
});
