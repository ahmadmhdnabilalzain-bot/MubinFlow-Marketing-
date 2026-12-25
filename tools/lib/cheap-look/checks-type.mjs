// Code checks of type, words, Arabic and the phone.
import { ratio } from './colour.mjs';

const AR = /[؀-ۿ]/;
const uniq = (a) => [...new Set(a)];
const heads = (p) => p.headings;

export function C20(p) {
  const sizes = uniq(p.texts.map((t) => Math.round(t.size)));
  const weights = uniq(p.texts.map((t) => t.weight));
  return [sizes.length > 7 && `${sizes.length} sizes (${sizes.sort((a, b) =>
    a - b).join(', ')})`, weights.length > 4 && `${weights.length} weights`]
    .filter(Boolean);
}

export const C21 = (p) => p.texts.filter((t) => t.size < 24
  && t.full.length > 1 && (ratio(t.color, t.bg) < 4.5
    || (t.weight <= 300 && t.size < 18))).map((t) => `${t.el} "${t.text
  .slice(0, 30)}"`);

export function C22(p) {
  const h = heads(p).find((x) => x.tag === 'H1');
  const least = p.vw > 900 ? 40 : 28;
  return h && h.size < least ? [`h1 ${h.size} px`] : [];
}

/** A huge word or motto set as one piece (C23, C28, C92). */
const huge = (h) => h.size >= 90;
export const C23 = (p) => heads(p).filter((h) => !huge(h)
  && h.lines.length >= 3
  && h.lines.filter((n) => n === 1).length >= h.lines.length - 1)
  .map((h) => `"${h.text.slice(0, 40)}"`);

const caps = (t) => t.transform === 'uppercase' || (/[A-Z]/.test(t.text)
  && t.text === t.text.toUpperCase());
export const C24 = (p) => p.texts.filter((t) => caps(t) && t.text.length > 90)
  .map((t) => `"${t.text.slice(0, 40)}..."`);

export function C25(p) {
  const bad = p.texts.filter((t) => !AR.test(t.text)).flatMap((t) => {
    if (t.size >= 32 && !caps(t) && t.spacing > t.size * 0.02) {
      return [`wide-tracked headline ${t.el}`];
    }
    // A price or a code ("AED 1,300") is not a run of capitals.
    const letters = t.text.match(/[A-Za-z]/g)?.length ?? 0;
    if (caps(t) && t.size < 24 && letters > 6 && t.spacing <= 0) {
      return [`untracked capitals ${t.el}`];
    }
    return t.full.length > 100 && t.size < 24 && t.lineHeight < t.size * 1.35
      ? [`crushed lines ${t.el}`] : [];
  });
  return uniq(bad);
}

const DEFAULT = new RegExp('^["\']?(arial|helvetica|times( new roman)?|roboto'
  + '|segoe ui|system-ui|-apple-system|verdana|tahoma|courier( new)?|serif'
  + '|sans-serif|cursive)["\']?$', 'i');
const face = (t) => t.family.split(',')[0].trim();
export const C26 = (p) => uniq(p.texts.filter((t) => DEFAULT.test(face(t)))
  .map((t) => `${t.el} set in ${face(t)}`));

/** Weight or style asked of a loaded family that holds no such face. */
export function C27(p) {
  return uniq(p.texts.flatMap((t) => {
    const fam = face(t).replace(/["']/g, '');
    const has = p.faces.filter((f) => f.family.toLowerCase()
      === fam.toLowerCase());
    if (!has.length) return [];
    const top = Math.max(...has.map((f) => Number(String(f.weight)
      .replace('normal', '400').replace('bold', '700').split(' ').at(-1))));
    // a browser fakes bold only when the heaviest face is under 600
    const out = t.synthesis && t.weight >= 600 && top < 600
      ? [`${t.el} faked weight ${t.weight}`] : [];
    if (t.italic && t.slant && !has.some((f) => f.style !== 'normal')) {
      out.push(`${t.el} faked italic`);
    }
    return out;
  }));
}

export const C28 = (p) => heads(p).filter((h) => !huge(h)
  && h.lines.length >= 2
  && h.lines.at(-1) === 1 && h.lines.some((n) => n > 1))
  .map((h) => `"${h.text.slice(0, 40)}"`);

const outlined = (t) => parseFloat(t.stroke) > 0;
export function C30(p) {
  // one outlined mark set as an object in a scene is free
  const marks = p.texts.filter(outlined);
  const free = marks.length === 1 && marks[0].size >= 90 ? marks[0] : null;
  return p.texts.filter((t) => t !== free && (t.clip || outlined(t)
    || t.shadow !== 'none' && !/rgba\([^)]*, 0\)/.test(t.shadow)))
    .map((t) => `${t.el} "${t.text.slice(0, 30)}"`);
}

export function C92(p) {
  // the brand's own motto, set huge, is free
  return heads(p).concat(p.texts).filter((x) => !huge(x))
    .filter((x) => /^(\p{Lu}\p{Ll}+[.!] ){2}\p{Lu}\p{Ll}+[.!]?$/u
      .test(x.text)).map((x) => `"${x.text}"`);
}

export function C93(p) {
  const h = heads(p);
  const two = h.filter((x) => x.colours.length > 1);
  return h.length >= 3 && two.length >= Math.max(3, h.length * 0.6)
    ? [`${two.length} of ${h.length} headings`] : [];
}

const SMALL = /^(a|an|and|as|at|by|for|in|of|on|or|the|to|with|is|our|your)$/i;
const titled = (s) => {
  const w = s.split(/\s+/).filter((x) => /^[a-z]/i.test(x));
  const big = w.filter((x, i) => i && !SMALL.test(x));
  return big.length >= 2 && big.every((x) => /^[A-Z][a-z]/.test(x));
};
export function C94(p) {
  const h = heads(p).filter((x) => x.text.split(/\s+/).length >= 3);
  return h.length >= 3 && h.every((x) => titled(x.text))
    ? [`all ${h.length} headings in title case`] : [];
}

export function C95(p) {
  if (p.vw > 500) return [];
  return [p.scrollW > p.vw + 2 && `sideways scroll (${p.scrollW} px)`,
    // small labels are free while the running text reads
    ...p.texts.filter((t) => t.size < 13 && t.full.split(/\s+/).length > 3)
      .map((t) => `${t.el} at ${t.size} px`),
    ...p.texts.filter((t) => t.rect.x + t.rect.w > p.vw + 2
      || t.rect.x < -2).map((t) => `${t.el} cut off`)].filter(Boolean);
}

const arabic = (p) => p.texts.filter((t) => AR.test(t.text));
const ARFACE = new RegExp('arabic|naskh|kufi|cairo|tajawal|almarai|readex'
  + '|amiri|reem|vazir|noto sans ar', 'i');

export function C101(p) {
  return uniq(arabic(p).filter((t) => !t.family.split(',')
    .some((f) => ARFACE.test(f))).map((t) => `${t.el} set in ${face(t)}`));
}

export const C102 = (p) => [...arabic(p).filter((t) => t.spacing !== 0)
  .map((t) => t.el), ...p.letterSplit.map((t) => `split by letter: ${t}`)];

const MARKS = /[\u064B-\u0652]/;
export const C103 = (p) => arabic(p).filter((t) => {
  if (t.size >= 32) {
    return t.lineHeight < t.size * (MARKS.test(t.full) ? 1.75 : 1.4) - 0.5;
  }
  return t.full.length > 40 && t.lineHeight < t.size * 1.58;
}).map((t) => t.el);

export function C104(p) {
  const ar = arabic(p);
  const mostly = ar.length > p.texts.length / 2 || /^ar/i.test(p.lang);
  return mostly && p.dir !== 'rtl' ? [`lang "${p.lang}" dir "${p.dir}"`] : [];
}

export function C106(p) {
  const western = /[0-9]/.test(p.text);
  const indic = /[٠-٩۰-۹]/.test(p.text);
  return western && indic ? ['both digit kinds in the page text'] : [];
}
