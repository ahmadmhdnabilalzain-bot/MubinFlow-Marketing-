// "smart", never "AI" in what a client reads (LEDGER 4kl, 4to): the
// intake questions, the client's own deliverable titles and the
// templates of the deliverables a client receives. "AI" stays where AI
// tools are integrated (4to) and in a named product (Google AI
// Overviews, AI Mode). Internal and agent-only text is not scanned.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = new URL('../../', import.meta.url);
const AR = /الذكاء الاصطناعي|ذكاء اصطناعي/;
const EN = /\bAI\b/;
const NAMED = /\bAI (Overviews?|Mode)\b|\bMeta AI\b/g;
const INTEGRATES = /integrat|تكامل/i;

/** The client-read texts: files, whole or in part. */
export const CLIENT_FILES = [
  'org/client-arabic/en.json', 'org/client-arabic/ar.json',
  'apps/web/src/server/site-reports.ts',
  'skills/account-manager/templates/agency-recommendation.md',
  'skills/client-onboarding/templates/client-brief.md',
  'skills/seo-specialist/templates/ranking-report.md',
  'skills/film-editor/templates/video-deliverable.md',
  'skills/graphic-designer/templates/design-deliverable.md',
  'skills/marketing-analyst/templates/client-report.md',
  'skills/account-manager/templates/client-update.md',
  'skills/copywriter/templates/website-copy.md',
  'skills/creative-director/templates/concept-cards.md',
  'skills/generation-specialist/templates/card-preview.md',
  'skills/client-onboarding/templates/onboarding-pack.md',
  'skills/client-onboarding/templates/access-checklist.md',
];
export const CLIENT_DIRS = ['org/intake'];

/** The lines of a text that say "AI" (or its Arabic) as our own word. */
export function aiLines(text) {
  const out = [];
  text.split('\n').forEach((line, i) => {
    const bare = line.replace(NAMED, '');
    if (INTEGRATES.test(line) || /^\s*(\/\/|\/\*|\*)/.test(line)) return;
    if (EN.test(bare) || AR.test(bare)) out.push(`${i + 1}: ${line.trim()}`);
  });
  return out;
}

const read = (rel) => fs.readFileSync(new URL(rel, ROOT), 'utf8');

/** Every fault in the client-read files: "file:line: text". */
export function clientAiFaults() {
  const files = [...CLIENT_FILES];
  for (const d of CLIENT_DIRS) {
    for (const f of fs.readdirSync(new URL(`${d}/`, ROOT))) {
      files.push(path.posix.join(d, f));
    }
  }
  return files.flatMap((f) => aiLines(read(f)).map((l) => `${f}:${l}`));
}
