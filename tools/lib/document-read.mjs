// Reads a file or a link a client gave, whole: PDF, Word, slides,
// sheets, pictures, text, or a web page. The reading is the intake
// reader's; a link is read by the web tool.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { claudeAsk } from './claude-ask.mjs';
import { SHEET_MODEL } from './document-sheet.mjs';

const root = path.resolve(import.meta.dirname, '../..');

/** The metered seat call of the sheet's seats; a manager who rules on
 * their talk is asked at its own model. */
export const sheetAsk = ({ system, task, model }) => claudeAsk({
  channel: 'document-sheet', model: model ?? SHEET_MODEL, system, task });

export async function readFileText(file) {
  const { createIntakeReader, sdkSee } = await import(
    '../../packages/intake-reader/src/index.ts');
  const { reader } = createIntakeReader({ see: sdkSee(SHEET_MODEL),
    limits: { maxBytes: 40 * 1024 * 1024 } });
  const bytes = fs.readFileSync(file);
  const r = await reader({ bytes, purpose: 'other',
    extension: path.extname(file).slice(1).toLowerCase() });
  return { name: path.basename(file), bytes,
    text: r.ok ? r.text : '' };
}

export function readLinkText(url) {
  const text = execFileSync('node', [path.join(root, 'tools/web.mjs'),
    'read', url], { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 });
  return { name: url, kind: 'link', ref: url, text };
}
