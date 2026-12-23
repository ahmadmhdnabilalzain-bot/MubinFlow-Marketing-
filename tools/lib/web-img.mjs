// The first picture of a mount's fallback, read from its HTML whatever
// quotes it uses (double, single or none).
const TAG = /<img\b(?:[^>"']|"[^"]*"|'[^']*')*>/ig;
const ATTR = new RegExp('\\s([^\\s"\'=<>/]+)(?:\\s*=\\s*'
  + '(?:"([^"]*)"|\'([^\']*)\'|([^\\s"\'<>]+)))?', 'g');

const attrsOf = (tag) => {
  const out = new Map();
  for (const m of tag.slice(4).matchAll(ATTR)) {
    const name = m[1].toLowerCase();
    // the first of a repeated name is the one a browser keeps
    if (!out.has(name)) out.set(name, m[2] ?? m[3] ?? m[4] ?? '');
  }
  return out;
};

/** { src, alt } of the first <img> that names a picture, or null. `alt`
 * is as written (entities not decoded) and '' when there is none. */
export function fallbackImg(inner) {
  for (const [tag] of String(inner ?? '').matchAll(TAG)) {
    const a = attrsOf(tag);
    if (a.get('src')) return { src: a.get('src'), alt: a.get('alt') ?? '' };
  }
  return null;
}

/** `html` with every <img> replaced by its alt text. */
export const altsInPlace = (html) => String(html).replace(TAG,
  (tag) => ` ${attrsOf(tag).get('alt') ?? ''} `);
