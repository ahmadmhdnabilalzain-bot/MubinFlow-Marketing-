// The design rules of a concept that code can measure (am-23). The
// document keeps colour as a list of hex values with no roles and type
// as two prose fields, so only what the maker writes in the agreed
// forms is measured: a text colour written `#RRGGBB on #RRGGBB` must
// meet WCAG AA contrast (4.5), and the Arabic type, where the type
// scale states a line height or tracking, must have a line height of at
// least 1.2 and no negative tracking. Pure.

export const AA = 4.5;
export const ARABIC_LINE_MIN = 1.2;
const PAIR = /#([0-9A-Fa-f]{6})\s+on\s+#([0-9A-Fa-f]{6})/g;

const channel = (v) => {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const luma = (hex) => {
  const n = parseInt(hex, 16);
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255)
    + 0.0722 * channel(n & 255);
};

/** The WCAG contrast ratio of two six-digit hex colours. */
export function contrastRatio(a, b) {
  const [hi, lo] = [luma(a), luma(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Every `#text on #ground` pair in a text, below AA. */
export function contrastProblems(text, at) {
  return [...String(text ?? '').matchAll(PAIR)].map((m) => ({ m,
    r: contrastRatio(m[1], m[2]) })).filter((x) => x.r < AA)
    .map(({ m, r }) => `${at}: text #${m[1]} on #${m[2]} has contrast `
      + `${r.toFixed(2)}:1, below WCAG AA (${AA}:1); name a text colour `
      + 'that meets it on that ground');
}

const ARABIC = /arabic|[\u0600-\u06FF]/i;
const LINE = /(?:line[- ]?height|leading)\s*(?:of|:|=)?\s*(\d+(?:\.\d+)?)/gi;
const TRACK = /(?:tracking|letter[- ]?spacing)\s*(?:of|:|=)?\s*[-\u2212]\s*\d/i;

/** Arabic display type: line height at least 1.2, tracking never
 * negative, read from the sentences of the scale that speak of Arabic. */
export function arabicTypeProblems(scale, at) {
  const out = [];
  for (const s of String(scale ?? '').split(/[;\n]|\.(?!\d)/).filter((x) =>
    ARABIC.test(x))) {
    for (const m of s.matchAll(LINE)) {
      if (Number(m[1]) < ARABIC_LINE_MIN) out.push(`${at}: Arabic line `
        + `height ${m[1]} is below ${ARABIC_LINE_MIN}; Arabic display `
        + `type needs at least ${ARABIC_LINE_MIN}`);
    }
    if (TRACK.test(s)) out.push(`${at}: Arabic type has negative `
      + 'tracking; Arabic display type has none');
  }
  return out;
}

/** The measurable design faults of the approved concepts. */
export function designProblems(concepts) {
  return (Array.isArray(concepts) ? concepts : []).flatMap((c) => {
    const at = `concept ${c.id}`;
    const prose = [c.lookAndFeel, c.type?.scale, c.heroTreatment,
      c.pagePicture?.prompt];
    return [...prose.flatMap((t) => contrastProblems(t, at)),
      ...arabicTypeProblems(c.type?.scale, at)];
  });
}
