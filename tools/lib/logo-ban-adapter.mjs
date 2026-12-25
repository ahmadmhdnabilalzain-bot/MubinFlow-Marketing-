// The logo gates over a built kit (LEDGER 4ta). The kit names its files
// its own way (logo/svg/<slug>-mark-colour.svg and so on); this reads
// them under the names the gates know, and reports what the kit does
// not yet produce as a missing file, so nothing is passed by silence.
import { logoBansGate } from './logo-bans.mjs';
import { sha } from './logo-ban-kit.mjs';
import { LIB } from './logo-lib.mjs';
import { guidePage } from './logo-guide.mjs';
import { lowerSpec } from './logo-pantone.mjs';

const text = (b) => (b ? Buffer.from(b).toString('utf8') : undefined);

/** Reads a guide page's html as the markdown the guide gate reads. */
export const guideText = (html) => html && String(html)
  .replace(/<h[1-3][^>]*>(.*?)<\/h[1-3]>/g, '## $1\n')
  .replace(/<li[^>]*>(.*?)<\/li>/g, '- $1').replace(/<[^>]+>/g, '');

/** The palette rows the master uses: hex, rgb, and what the route
 * records of CMYK and Pantone (`route.spec`: { "#hex": { cmyk,
 * pantone } }); a colour with none is a fault of item 74. */
export function specRowsOf(route, master) {
  const hexes = [...new Set([...String(master).matchAll(
    /fill="(#[0-9a-fA-F]{6})"/g)].map((m) => m[1].toLowerCase()))];
  return hexes.map((hex) => {
    const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    return { hex, rgb, cmyk: cmykOf(rgb),
      ...(lowerSpec(route.spec)[hex] ?? {}) };
  });
}

/** CMYK is arithmetic from RGB; a Pantone reference is a designer's
 * choice and is never made up here. */
function cmykOf(rgb) {
  const k = 1 - Math.max(...rgb) / 255;
  if (k >= 1) return [0, 0, 0, 100];
  return [...rgb.map((v) => (1 - v / 255 - k) / (1 - k) * 100), k * 100]
    .map(Math.round);
}

/** The delivery the gates take, from a built kit's `files`
 * ([{ path, bytes }]), the route and the sheet. */
export function kitDelivery(files, route, sheet, slug) {
  const by = new Map(files.map((f) => [f.path, f.bytes]));
  const logo = (n) => text(by.get(`logo/svg/${slug}-${n}.svg`));
  const named = {
    'logo-horizontal-en.svg': logo('horizontal-colour'),
    'logo-horizontal-ar.svg': logo('arabic-colour'),
    'logo-stacked-en.svg': text(by.get('logo/stacked-en.svg')),
    'logo-stacked-ar.svg': text(by.get('logo/stacked-ar.svg')),
    'mark-only.svg': text(by.get('logo/mark-only.svg')),
    'logo-light.svg': logo('horizontal-colour'),
    'logo-dark.svg': logo('horizontal-reversed'),
    'favicon.svg': text(by.get('logo/favicon.svg')),
    'og-image.png': by.get('logo/og-image.png'),
    'app-icon.svg': text(by.get('logo/app-icon.svg')),
    'wordmark-en.svg': text(by.get('logo/wordmark-en.svg')),
    'wordmark-ar.svg': text(by.get('logo/wordmark-ar.svg')),
  };
  const present = Object.fromEntries(Object.entries(named)
    .filter(([, v]) => v));
  const master = named['mark-only.svg'];
  return { master, wordmark: named['wordmark-en.svg'],
    light: named['logo-light.svg'], dark: named['logo-dark.svg'],
    files: present, palette: specRowsOf(route, master ?? ''),
    manifest: by.get('logo/kit.json') ? JSON.parse(text(by.get(
      'logo/kit.json'))) : undefined,
    guide: { en: guideText(guidePage('en', sheet.tradeName.en)),
      ar: guideText(guidePage('ar', sheet.tradeName.en)) },
    mark: { id: route.mark,
      tags: route.symbol ? [] : LIB.marketingLogo(route.mark).tags },
    route: { sector: sheet.sector }, client: sheet.tradeName.en,
    spec: { weight: 700, ...(route.symbol
      // designed for this brand from its own written idea (5be)
      ? { origin: 'generated', cut: { kind: 'generated-symbol',
        note: route.symbol.idea.why } }
      : { origin: 'library-start', cut: route.cut }) },
    library: [], delivered: [] };
}

/** The library marks a delivery must not equal (ruling 4). */
export const libraryOf = (ids) => ids.map((id) => ({ id,
  svg: LIB.marketingLogoSvg(id, { finish: 'flat', animate: false,
    part: 'mark' }) }));

/** Every fault of a kit under the logo bans: [string]. */
export async function kitBanFaults(files, route, sheet, slug, extra = {}) {
  const d = { ...kitDelivery(files, route, sheet, slug), ...extra };
  d.library ??= [];
  d.languages ??= sheet.languages;
  return (await logoBansGate(d)).faults;
}

export { sha };
