// Reads a file or a link a client gave, whole: PDF, Word, slides,
// sheets, pictures, text, or a web page. The reading is the intake
// reader's; a link is read by the web tool.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { claudeAsk } from './claude-ask.mjs';
import { modelOfAgent }
  from './seat-model.mjs';

const root = path.resolve(import.meta.dirname, '../..');

/** The metered seat call of the sheet's seats, each on its own agent's
 * model; a manager who rules on their talk is asked at the model named.
 * `call` stands in for the model in a test. */
export const sheetAsk = ({ role, system, task, model, work },
  call = claudeAsk) =>
  // writing and mending a sheet are work; a question has the channel
  call({ ...(work ? { work } : { channel: 'document-sheet' }),
    model: model ?? modelOfAgent(role), system, task });

export async function readFileText(file) {
  const { createIntakeReader, sdkSee } = await import(
    '../../packages/intake-reader/src/index.ts');
  const { reader } = createIntakeReader({ see: sdkSee(),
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
