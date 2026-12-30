// The files that may name the old pool (5dt), each with its reason. A
// file is added here only when no seat, prompt or tool is given its text.
const group = (reason, names) => names.trim().split(/\s+/)
  .map((n) => [`tools/${n}${n.includes('.') ? '' : '.mjs'}`, reason]);

export const ALLOWED = Object.fromEntries([
  ...group('checks the pool files that stay; no seat is given their text',
    `check-external-skills check-lines check-org check-sources-opened
    check-sources.py exam-floors lib/business-read lib/client-ai-word
    lib/completeness lib/contra-pool lib/contra-vat-kept lib/drawn-lines
    lib/examples lib/external-skills lib/files
    lib/frontmatter lib/links
    lib/mistakes-of-agents lib/names lib/no-gemini-arabic lib/org
    lib/practice-gate lib/release-flag lib/settled-lines lib/structure
    lib/socpack-4un lib/socpack-4un-rules no-hosting-scan pages-gone
    period-model-allow period-model-scan rule-hunt-words-find rule-net
    validate-pack lib/held-packs lib/testkit`),
  ...group('writes pool pages from data; no seat is given them',
    `lib/deliverable-rubrics lib/review-bar lib/senior-bar
    lib/result-trait-export lessons-export
    craft-cgi-vfx-dry-run`),
  ...group('names the pool to keep it out or to audit it',
    `lib/old-pool-cut lib/rule-sections lib/arabic-scope
    lib/line-audit-data converge-replay lib/gen-loop-record
    lib/gen-loop-pool lead/join.sh`),
  ['packages/studio/ADDING-A-FAMILY.md', 'says what `npm run gen` writes'],
  ['packages/studio/src/sound/pack-sound.ts', 'its own sound packs'],
  ['packages/studio/src/sound/synth.ts', 'its own sound packs'],
  ['packages/studio/src/sound/voice.ts', 'its own sound packs'],
  ['packages/library-mcp/README.md', 'the site library, not a seat tool'],
  ['packages/contract/src/marketing-internals.ts',
    'tool names a client is never shown'],
]);
