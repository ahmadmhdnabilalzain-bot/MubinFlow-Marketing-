// Finds e-mail addresses that could be somebody's: the repository is
// public. Reserved and example domains are invented by definition;
// anything else needs a reason in org/address-reasons.json.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const ADDRESS = new RegExp('(?<![\\w.+-])[A-Za-z0-9._%+-]+@'
  + '(?:[A-Za-z0-9-]+\\.)+[A-Za-z]{2,}(?![\\w-])', 'g');
const INVENTED = /(^|\.)(example(\.(com|org|net|ae))?|test|invalid|localhost)$/;
const FILE_NAME =
  /\.(png|jpe?g|svg|webp|gif|webm|mp4|avif|woff2?|m?js|ts|css|json|fbx)$/;
const BINARY = new RegExp('\\.(png|jpe?g|webp|gif|mp4|webm|woff2?|ttf|otf|'
  + 'pdf|zip|gz|glb|hdr|wav|mp3|ico|avif|ktx2|bin|onnx)$', 'i');
// lock files quote third-party package authors
const LOCK = /(^|\/)(pnpm-lock\.yaml|package-lock\.json)$/;

export const loadReasons = (root) => JSON.parse(fs.readFileSync(
  `${root}org/address-reasons.json`, 'utf8'));

// a mail service anybody can open a box at
const PERSONAL = new RegExp('^((gmail|googlemail|icloud|me|mac|aol|msn|'
  + 'gmx|mail|zoho|proton|protonmail|eim|qq)\\.(com|net|me|ae|de)|pm\\.me|'
  + 'emirates\\.net\\.ae|(yahoo|ymail|hotmail|outlook|live|yandex)'
  + '(\\.[a-z]{2,3}){1,2})$');

/** A lesson of a studied site, written `what-it-shows@site`. */
const lessonId = (local, domain, file) => file.startsWith('lab/')
  && !PERSONAL.test(domain) && /^[a-z0-9]+(-[a-z0-9]+)+$/.test(local);

/** The addresses in one file that no reason covers. */
export function realAddresses(text, file, reasons) {
  if (reasons.files[file]) return [];
  return (text.match(ADDRESS) ?? []).map((a) => a.toLowerCase())
    .filter((a) => {
      const [local, domain] = a.split('@');
      return !INVENTED.test(domain) && !FILE_NAME.test(domain)
        && !reasons.domains[domain] && !reasons.addresses[a]
        && !lessonId(local, domain, file);
    });
}

/** Every tracked text file under `root`, read one at a time. */
export function* trackedTexts(root) {
  const list = execFileSync('git', ['ls-files', '-z'],
    { cwd: root, encoding: 'utf8', maxBuffer: 1 << 27 }).split('\0');
  for (const path of list) {
    if (!path || BINARY.test(path) || LOCK.test(path)) continue;
    let text;
    try { text = fs.readFileSync(`${root}${path}`, 'utf8'); } catch {
      continue; // a link or a file taken away in the working tree
    }
    yield { path, text };
  }
}
