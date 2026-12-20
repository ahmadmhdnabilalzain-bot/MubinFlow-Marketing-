// Logo gate: the asset kit and its guide (LEDGER 4ta; owner items 146,
// 119, 65). The kit is five named files under version control (a
// manifest of hashes and a version); the guide has Do's and Don'ts in
// English and in Arabic.
import crypto from 'node:crypto';

const fault = (ban, code, msg) => `ban-${ban} ${code}: ${msg}`;
export const KIT_FILES = ['logo-dark.svg', 'logo-light.svg',
  'mark-only.svg', 'favicon.svg', 'og-image.png'];
const PNG = [0x89, 0x50, 0x4e, 0x47];
export const sha = (b) => crypto.createHash('sha256').update(b)
  .digest('hex');

/** Item 146: the five files, the og image a real 1200 x 630 PNG, and
 * a manifest { version, files: { name: sha256 } } that matches. */
export function kitFaults(files, manifest) {
  const out = KIT_FILES.filter((f) => !files[f]).map((f) => fault(146,
    'missing', `${f} is not in the kit`));
  const og = files['og-image.png'];
  if (og) {
    const b = Buffer.from(og);
    if (!PNG.every((v, i) => b[i] === v)) out.push(fault(146, 'og-not-png',
      'og-image.png is not a PNG'));
    else if (b.readUInt32BE(16) !== 1200 || b.readUInt32BE(20) !== 630) {
      out.push(fault(146, 'og-size', 'og-image.png is not 1200 x 630'));
    }
  }
  if (!manifest?.version) out.push(fault(146, 'no-version', 'the kit has '
    + 'no version (it is not under version control)'));
  for (const f of KIT_FILES.filter((x) => files[x])) {
    const want = manifest?.files?.[f];
    if (manifest?.files && want !== sha(files[f])) out.push(fault(146,
      'hash', `${f} does not match the manifest hash`));
  }
  return out;
}

const DO_AR = '\u0627\u0641\u0639\u0644|\u0645\u0627 \u064a\u062c\u0628';
const NO_AR = '\u0644\u0627\\s*\u062a\u0641\u0639\u0644|'
  + '\u0645\u0627 \u0644\u0627 \u064a\u062c\u0628';
const heads = {
  en: [/^#+\s*do(?:'|\u2019)?s?\b/im, /^#+\s*don(?:'|\u2019)?t/im],
  ar: [new RegExp(`^#+\\s*(?:${DO_AR})`, 'm'),
    new RegExp(`^#+\\s*(?:${NO_AR})`, 'm')],
};
const bullets = (t, h) => {
  const at = t.search(h);
  if (at < 0) return 0;
  const rest = t.slice(at).split('\n').slice(1);
  const end = rest.findIndex((l) => /^#+\s/.test(l));
  return (end < 0 ? rest : rest.slice(0, end)).filter((l) => /^\s*[-*]\s+\S/
    .test(l)).length;
};

/** Item 119: Do's and Don'ts in English and Arabic, five or more
 * of each, the Arabic in Arabic letters. */
export function guideFaults({ en, ar } = {}) {
  const out = [];
  for (const [lang, text] of [['en', en], ['ar', ar]]) {
    if (!text) {
      out.push(fault(119, 'missing', `no ${lang} guide`));
      continue;
    }
    if (lang === 'ar' && (text.match(/[\u0600-\u06ff]/g) ?? []).length < 20) {
      out.push(fault(119, 'not-arabic', 'the Arabic guide has no Arabic'));
    }
    const [d, n] = heads[lang].map((h) => bullets(text, h));
    if (d < 5) out.push(fault(119, 'dos', `${lang}: ${d} Do's (needs 5)`));
    if (n < 5) out.push(fault(119, 'donts', `${lang}: ${n} Don'ts `
      + '(needs 5)'));
  }
  return out;
}
