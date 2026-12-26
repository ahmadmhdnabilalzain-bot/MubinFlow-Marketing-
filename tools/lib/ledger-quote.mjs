// org/rules-register.json is cut from LEDGER.md: a line of it that the
// ledger holds word for word is the owner's own sentence, judged there.
// That one file, that one kind of line: every other line of it is judged.
import fs from 'node:fs';

const REGISTER = 'org/rules-register.json';
const flat = (s) => s.replace(/\s+/g, ' ').trim();
let ledger;

export function ledgerQuote(file, line) {
  if (file !== REGISTER) return false;
  const found = /^"((?:[^"\\]|\\.)*)",?$/.exec(line.trim());
  if (!found) return false;
  const said = flat(JSON.parse(`"${found[1]}"`));
  // a short scrap is found in any text: it proves nothing
  if (said.length < 20) return false;
  ledger ??= flat(fs.readFileSync(
    new URL('../../LEDGER.md', import.meta.url), 'utf8'));
  return ledger.includes(said);
}
