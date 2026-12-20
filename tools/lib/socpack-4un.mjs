// Social is two services (LEDGER 4uk, 4ul, 4um, 4un, 4uo): (1) content
// creation and scheduling, (2) ads campaign management only. This scan
// reads the social packs and fails on a line that says otherwise.
import fs from 'node:fs';
import path from 'node:path';
import { RULES, ALLOWED } from './socpack-4un-rules.mjs';

const ROOT = new URL('../../', import.meta.url).pathname;

/** Folders and files in scope (W-BRIEFING files are left out). */
export const SCOPE = {
  dirs: [
    'skills/social-media-manager', 'skills/community-manager',
    'skills/zernio', 'skills/social-listening', 'skills/client-onboarding',
    'evals/social-media-manager', 'evals/community-manager',
    'evals/zernio', 'evals/social-listening', 'evals/client-onboarding',
  ],
  files: [
    'skills/costing-analyst/frameworks/service-costs-2.md',
    'skills/costing-analyst/SKILL.md',
    'skills/costing-analyst/examples/scheduling-four-times-a-week.md',
    'skills/costing-analyst/playbooks/estimate-a-package.md',
    'skills/costing-analyst/frameworks/service-route-lines.md',
    'skills/costing-analyst/frameworks/price-rule.md',
    'skills/costing-analyst/frameworks/reverse-costing-and-vat.md',
    'skills/costing-analyst/frameworks/method-and-formula.md',
    'skills/compliance/stop-rules.md',
    'skills/trend-analyst/playbooks/ride-a-trend.md',
    'skills/industry-playbooks/food-and-delivery.md',
  ],
  skip: [
    /^skills\/social-media-manager\/SKILL\.md$/,
    /^skills\/social-media-manager\/playbooks\/briefing-.*\.md$/,
  ],
  // W-BRIEFING owns both; SKILL.md still has the old line 134 and the
  // zip router entry. Remove the first pattern once that fix lands.
  skipReason: 'W-BRIEFING files, left allowed until their fix lands',
};

/** Paragraphs of a text: [startLine, joined text]. */
export function paragraphs(text) {
  const out = [];
  let cur = null;
  text.split('\n').forEach((line, i) => {
    if (!line.trim()) { cur = null; return; }
    if (!cur) { cur = [i + 1, '']; out.push(cur); }
    cur[1] += `${cur[1] ? ' ' : ''}${line.trim()}`;
  });
  return out;
}

const sentences = (p) => p.split(/(?<=[.!?;])\s+(?=[A-Z"(`])/);

function fire(file, line, rule, text) {
  return { file, line, rule: rule.id, text };
}

/** The faults of one file: {file, line, rule, text}. */
export function scanText(file, text) {
  const faults = [];
  for (const [line, para] of paragraphs(text)) {
    for (const rule of RULES) {
      const parts = rule.where === 'sentence' ? sentences(para) : [para];
      for (const s of parts) {
        if (rule.test(s)) faults.push(fire(file, line, rule, s));
      }
    }
  }
  return faults;
}

const ADS_LABEL = /ads management service/i;

const CM = 'skills/community-manager/';
const CM_DIRS = ['playbooks', 'frameworks', 'checklists', 'templates',
  'examples'].map((d) => `${CM}${d}/`);

/** Files whose head must say they belong to the ads management service:
 * [test on the path, lines to look in]. */
export const LABELS = [
  [(f) => f === `${CM}SKILL.md`, 40],
  [(f) => CM_DIRS.some((d) => f.startsWith(d)), 12],
  [(f) => /^skills\/community-manager\/library\/\w+\/index\.md$/.test(f), 12],
  [(f) => f === `${CM}uae.md` || f === `${CM}tools.md`, 12],
  [(f) => f.endsWith('social-media-manager/playbooks/inbox-and-dms.md'), 30],
  [(f) => f === 'skills/zernio/comments-api.md', 30],
];

/** Faults where a required label is missing in the file's head. */
export function labelFaults(file, text) {
  const out = [];
  for (const [applies, within] of LABELS) {
    if (!applies(file)) continue;
    const head = text.split('\n').slice(0, within).join(' ');
    if (!ADS_LABEL.test(head.replace(/\s+/g, ' '))) {
      out.push({ file, line: 1, rule: 'label-missing', text: file });
    }
  }
  return out;
}

function walk(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.md')) out.push(p);
  }
}

/** The in-scope markdown files, relative to the repository root. */
export function scopeFiles(root = ROOT) {
  const all = [];
  for (const d of SCOPE.dirs) {
    const abs = path.join(root, d);
    if (fs.existsSync(abs)) walk(abs, all);
  }
  for (const f of SCOPE.files) all.push(path.join(root, f));
  return all.map((p) => path.relative(root, p)).filter((r) => (
    !SCOPE.skip.some((re) => re.test(r))
    && fs.existsSync(path.join(root, r))));
}

/** Split faults into real ones and unused exceptions. */
export function applyAllowed(faults, allowed = ALLOWED) {
  const used = new Set();
  const real = faults.filter((f) => {
    const hit = allowed.find((a) => a.file === f.file
      && a.rule === f.rule && f.text.includes(a.contains));
    if (hit) used.add(hit);
    return !hit;
  });
  return { real, unused: allowed.filter((a) => !used.has(a)) };
}

/** All faults of a tree, minus the allowed; unused exceptions listed. */
export function treeFaults(root = ROOT, allowed = ALLOWED) {
  const faults = [];
  for (const rel of scopeFiles(root)) {
    const text = fs.readFileSync(path.join(root, rel), 'utf8');
    faults.push(...scanText(rel, text), ...labelFaults(rel, text));
  }
  return applyAllowed(faults, allowed);
}

export { RULES, ALLOWED };
