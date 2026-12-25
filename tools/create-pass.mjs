// Free dry run of the two passes: prints both prompts, no call.
// Usage: node tools/create-pass.mjs dry <order.json>
import 'tsx';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createTask, CREATE_SYSTEM } from './lib/create-pass.mjs';
import { editTask, EDIT_SYSTEM } from './lib/edit-pass.mjs';
import { NAMES_NOTE, DESIGN_NOTE } from './lib/make-concept.mjs';
import { SIGNED_NOTE } from './lib/concept-signed.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const read = (f) => { try { return fs.readFileSync(f, 'utf8'); } catch {
  return ''; } };
const json = (f) => { try { return JSON.parse(read(f)); } catch {
  return {}; } };

const STATUS = 'Every product the suite record has as live shows a Live '
  + 'mark in its own badge; every coming one shows Coming soon.';
const FOOTER = 'The footer holds the maker, the licence as given, '
  + 'copyright, Privacy and Terms.';
const PALETTE = 'Colour only from the kept brand; yellow on the action '
  + 'only.';

/** Both prompts for an order, read only. */
export function dry(orderFile) {
  const order = json(orderFile);
  const dir = path.dirname(path.resolve(orderFile));
  const docs = path.join(dir, 'docs');
  const brief = json(path.join(docs, 'client-brief.json')).body ?? {};
  const intake = json(order.intake?.file ?? '');
  const study = intake.websiteStudy
    ?? json(path.join(docs, 'assessment-website.json')).body ?? {};
  const leaders = read(path.join(root,
    'docs/references/owner-concepts/gemini-five.md')).slice(0, 6000);
  const create = createTask({ vision: '[PLACEHOLDER: the client\'s own '
    + 'words, verbatim]', leaders, brief: JSON.stringify(brief)
    .slice(0, 9000), study: JSON.stringify(study).slice(0, 9000), n: 5 });
  const edit = editTask({ concepts: [{ id: 'concept-1', headline: '...',
    lead: '...' }], rules: [NAMES_NOTE, SIGNED_NOTE, DESIGN_NOTE, STATUS,
    FOOTER, PALETTE], facts: { brand: order.brand, signed: order.signed } });
  return { create, edit };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [cmd, file] = process.argv.slice(2);
  if (cmd !== 'dry' || !file) {
    console.error('usage: node tools/create-pass.mjs dry <order.json>');
    process.exit(2);
  }
  const { create, edit } = dry(file);
  console.log(`=== CREATE SYSTEM ===\n${CREATE_SYSTEM}\n\n=== CREATE TASK `
    + `(${create.length} chars) ===\n${create}\n\n=== EDIT SYSTEM ===\n`
    + `${EDIT_SYSTEM}\n\n=== EDIT TASK (${edit.length} chars) ===\n${edit}`);
}
