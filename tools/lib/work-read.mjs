// The work a talk is about, as its reader has it: words and code whole, a
// picture or film attached by its bytes, any other file named. It loads
// nothing of the talks, so the manager's door and the maker's order share it.
import fs from 'node:fs';
import path from 'node:path';

const SHOWN = /\.(png|jpe?g|webp|gif|mp4|mov|webm)$/i;
const READ = /\.(json|md|txt|html|svg|m?js|css|csv)$/i;

/** The work a ruling is on: its words, and its files by name. A picture
 * or film is attached; any other file is read in whole. */
export function workOf(work) {
  if (work === undefined || work === null) return { said: [], files: [] };
  const { text, files = [] } = typeof work === 'object' && work.files
    ? work : { text: work };
  const said = ['--- the work as it stands ---',
    typeof text === 'string' ? text : JSON.stringify(text ?? '')];
  const shown = [];
  for (const f of files) {
    const at = typeof f === 'string' ? f : f.name;
    const bytes = () => f.bytes ?? fs.readFileSync(f);
    // gone since the work was named: said, never a bare throw
    if (!f.bytes && !fs.existsSync(at)) {
      said.push(`${at}: the file is missing`);
      continue;
    }
    // another kind (a sound, a binary) is named, never read in as words
    if (!SHOWN.test(at) && !READ.test(at)) {
      said.push(`${at}: not attached`);
      continue;
    }
    if (SHOWN.test(at)) shown.push({ name: path.basename(at),
      bytes: bytes() });
    said.push(SHOWN.test(at) ? `attached: ${at}`
      : `${at}:\n${bytes().toString()}`);
  }
  return { said, files: shown };
}

/** The files the work names that are not there. */
export const missingFiles = (work) => (work?.files ?? [])
  .filter((f) => !f?.bytes && !fs.existsSync(typeof f === 'string' ? f
    : f.name));
