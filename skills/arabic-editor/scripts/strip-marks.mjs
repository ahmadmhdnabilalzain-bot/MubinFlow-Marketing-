// Strip only the named Arabic marks from data, and report the letters
// that changed. Never strips U+0653 to U+0655 (madda, hamza marks).
// Usage: node strip-marks.mjs [--dagger] word ...
export function strip(word, { dagger = false } = {}) {
  const re = dagger ? /[ً-ْٰ]/gu : /[ً-ْ]/gu;
  return word.normalize('NFC').replace(re, '');
}

const HAMZA = /[\u0622-\u0626]/gu;
const countHamza = (w) => (w.match(HAMZA) ?? []).length;

export function report(words, opts = {}) {
  return words.map((w) => {
    const before = w.normalize('NFC');
    const after = strip(w, opts);
    return {
      before, after,
      letterChanged: countHamza(before) !== countHamza(after),
      marksRemoved: [...before].length - [...after].length,
    };
  });
}

if (process.argv[1] && process.argv[1].endsWith('strip-marks.mjs')) {
  const args = process.argv.slice(2);
  const dagger = args.includes('--dagger');
  const words = args.filter((a) => a !== '--dagger');
  for (const r of report(words, { dagger })) {
    console.log(`${r.before}\t${r.after}\tmarks ${r.marksRemoved}`
      + (r.letterChanged ? '\tLETTER CHANGED' : ''));
  }
}
