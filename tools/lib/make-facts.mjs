// LEDGER 4pt (am-4, am-5, am-6): what `make` knows of the client's uploads,
// told to every agent, and the checks on the document it produced. The
// record is the signed intake; the agent's words are judged against it
// by the intake chat's own rule (packages/marketing, intake-chat-facts),
// and against the rule on talk of its own tools (make-meta).
import fs from 'node:fs';
import path from 'node:path';
import { metaFaults, textOf } from './make-meta.mjs';
import { countedGroupProblems } from './counted-group.mjs';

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

/** The distinct files of the sends (am-6): the client may send the same
 * file again, so a file is listed once by name, and is read when ANY
 * send of it was read. */
export function distinctFiles(sends) {
  const by = new Map();
  for (const s of sends) {
    by.set(s.name, { name: s.name, read: s.read
      || by.get(s.name)?.read === true });
  }
  return [...by.values()];
}

/** The facts in words, for the agents' shared material. `files`: the
 * sends as the record holds them; the agents get the distinct files. */
export function uploadFactsText(sends) {
  if (sends.length === 0) return 'The client uploaded no files (the '
    + 'record). Say no count of uploaded files, screens or images.';
  const files = distinctFiles(sends);
  const ok = files.filter((f) => f.read).length;
  const again = sends.length > files.length ? ` Some files were sent more `
    + `than once (${sends.length} sends in all); a file is read when any `
    + 'send of it was read, and a count of sends is not a count of files.'
    : '';
  return `Files the client uploaded (the signed intake's record, one `
    + `line a distinct file): ${files.length} sent, ${ok} read, `
    + `${files.length - ok} could not be read. Each: ${files.map((f) =>
      `${f.name} (${f.read ? 'read' : 'NOT read'})`).join('; ')}.${again} `
    + 'State a count of uploads, screens or files, or say that one was '
    + 'unread, only as this record has it.';
}

/** What a produced document (or text) gets wrong against the record of
 * the uploads, and says of the agent's own tools. `m`: the marketing
 * package (its upload rule); `v`: the document body or the text. The
 * distinct files judge a count of files and any unread claim; the sends
 * judge a count of uploads or sends. */
export function producedFaults(m, order, v) {
  const text = textOf(v);
  const sends = uploadsOf(order);
  const files = distinctFiles(sends);
  return [...m.marketingUploadFaults(text, files, sends.length, SENT,
    files.length), ...metaFaults(text)];
}

/** The faults of a client brief's own content when it is made or
 * revised (am-13): a counted line in the service lines or hero stock
 * names no product, so the maker asks the client for the names. The
 * rule is here, at the gate, and not in the contract schema, which
 * replays briefs signed before the rule (a stored order never breaks
 * on a rule made later). `body`: the document body. */
export function briefFaults(artifact, body) {
  if (artifact !== 'client-brief') return [];
  return countedGroupProblems({ brief: body ?? {} });
}
