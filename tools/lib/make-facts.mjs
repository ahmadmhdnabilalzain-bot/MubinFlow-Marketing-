// LEDGER 4pt (am-4, am-5): what `make` knows of the client's uploads,
// told to every agent, and the checks on the document it produced. The
// record is the signed intake; the agent's words are judged against it
// by the intake chat's own rule (packages/marketing, intake-chat-facts),
// and against the rule on talk of its own tools (make-meta).
import fs from 'node:fs';
import path from 'node:path';
import { metaFaults, textOf } from './make-meta.mjs';

/** A sentence that says files were sent: only there is a stated count
 * of screens or images the count of uploads (not "3 hero images"). */
export const SENT = new RegExp('\\b(?:upload(?:ed|s)?|sent|received|handed'
  + '|supplied|attached)\\b', 'i');

/** The files of the order's signed intake, with what was read of each;
 * empty for a stand-in brief or an intake with none. */
export function uploadsOf(order) {
  if (order.intake?.kind !== 'chat') return [];
  const s = JSON.parse(fs.readFileSync(path.resolve(order.intake.file),
    'utf8'));
  return (s.uploads ?? []).map((u) => ({ name: u.name,
    read: u.read === true }));
}

/** The facts in words, for the agents' shared material. */
export function uploadFactsText(files) {
  if (files.length === 0) return 'The client uploaded no files (the '
    + 'record). Say no count of uploaded files, screens or images.';
  const ok = files.filter((f) => f.read).length;
  return `Files the client uploaded (the signed intake's record): `
    + `${files.length} sent, ${ok} read, ${files.length - ok} could not `
    + `be read. Each: ${files.map((f) => `${f.name} (${f.read ? 'read'
      : 'NOT read'})`).join('; ')}. State a count of uploads, screens or `
    + 'files, or say that one was unread, only as this record has it.';
}

/** What a produced document (or text) gets wrong against the record of
 * the uploads, and says of the agent's own tools. `m`: the marketing
 * package (its upload rule); `v`: the document body or the text. */
export function producedFaults(m, order, v) {
  const text = textOf(v);
  const files = uploadsOf(order);
  return [...m.marketingUploadFaults(text, files, files.length, SENT),
    ...metaFaults(text)];
}
