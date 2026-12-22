// Figures in a story film: the only number it may make up is the time of
// day or the date that sets its scene. Every other figure must stand, as
// a whole number with its unit, in what the order says as fact.

const MONTH = '(?:January|February|March|April|May|June|July|August|'
  + 'September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|'
  + 'Sept|Sep|Oct|Nov|Dec)';
const DAY = '(?:3[01]|[12]\\d|0?[1-9])(?:st|nd|rd|th)?';
export const TIME = '(?:[01]?\\d|2[0-3]):[0-5]\\d';
const SCENE = new RegExp(`(?<![\\d:.,])(?:${TIME}(?![\\d:])|${DAY} ${
  MONTH}\\b|${MONTH}\\b ${DAY}(?![\\d.,%]))`, 'gi');
const FILES = /[\w-]*\.(?:xlsx|pdf|docx|jpg)\b/gi;

/** One spelling for a figure and its unit, whatever the writer typed. */
export const plain = (t) => String(t)
  .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660))
  .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x6f0))
  .replace(/(\d)[,٬](?=\d{3}(?!\d))/g, '$1').replace(/٫/g, '.')
  .toLowerCase()
  .replace(/ ?(?:per ?cent|٪)/g, '%')
  .replace(/\b(?:dirhams?|dhs?)\b/g, 'aed').replace(/\$|\busd\b/g, ' usd ')
  .replace(/(\d+(?:\.\d+)?) ?(aed|usd)\b/g, '$2 $1')
  .replace(/\b(aed|usd) +(?=\d)/g, '$1_');

const FIGURE = /(?:\b(?:aed|usd)_)?\d+(?:\.\d+)?%?|%|\b(?:aed|usd)\b/g;
const figures = (t) => plain(t).match(FIGURE) ?? [];

/** The figures in `text` that `facts` does not hold. */
export function madeFigures(text, facts) {
  const held = new Set(figures(facts));
  return figures(text.replace(SCENE, ' ').replace(FILES, ' '))
    .filter((f) => !held.has(f));
}
