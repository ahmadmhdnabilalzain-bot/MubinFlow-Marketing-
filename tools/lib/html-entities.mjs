// The character references a client's words carry in plain HTML (an
// apostrophe, a dash, Arabic as numbers): one reader for the build
// (web-mounts, seo-geo-page). The page runtime has its own copy of the
// same table (web-runtime/markup/html.ts); a test holds the two equal.
export const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: '\'',
  nbsp: ' ', rsquo: '\u2019', lsquo: '\u2018', rdquo: '\u201d',
  ldquo: '\u201c', sbquo: '\u201a', bdquo: '\u201e', mdash: '\u2014',
  ndash: '\u2013', hellip: '\u2026', middot: '\u00b7', bull: '\u2022',
  copy: '\u00a9', reg: '\u00ae', trade: '\u2122', laquo: '\u00ab',
  raquo: '\u00bb', times: '\u00d7', deg: '\u00b0', euro: '\u20ac' };

/** `s` with its character references written as the characters; one
 * pass, so "&amp;lt;" becomes "&lt;" and no further. */
export const decodeEntities = (s) => String(s).replace(
  /&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') {
      const n = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16)
        : parseInt(e.slice(1), 10);
      return Number.isInteger(n) && n > 0 && n <= 0x10ffff
        && !(n >= 0xd800 && n <= 0xdfff) ? String.fromCodePoint(n) : m;
    }
    return NAMED[e.toLowerCase()] ?? m;
  });
