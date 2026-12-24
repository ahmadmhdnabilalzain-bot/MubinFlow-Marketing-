// What the website build takes from the order, and what it needs before
// any seat is paid: the order's kept wordmark and the picked concept's
// supplied screens (LEDGER 4qe, 4if), and the machine's speed-run tools
// (LEDGER 4tc). A gap is refused here, not after the model's work.
import { missingTools } from './build-machine.mjs';
import { keptLogos, wordmarkFile } from './preview-image.mjs';
import { screensOf } from './preview-screens.mjs';
import { designRich, motionFiles } from './rich-media-record.mjs';

/** { files, note } for the build, or { refusal } with the reason.
 * `deps`: { assets (a test's or a caller's own list), brandDir, ask,
 * missing (stand-in for the tools check) }. */
export function buildInputs(order, concept, deps = {}) {
  // a stand-in seat (a test) spends nothing: no machine check for it
  const missing = deps.missing ?? (deps.ask ? () => [] : missingTools);
  const gone = missing();
  if (gone.length) return { refusal: gone.map((x) => `missing ${x.tool}: `
    + `${x.need}; ${x.fix}`).join('; ') };
  if (deps.assets) return { files: deps.assets, note: '' };
  const screens = screensOf(concept, order, {});
  if (screens.missing.length) return { refusal: 'the screens of the '
    + `concept are not on this machine: ${screens.missing.join(', ')} `
    + '(set the order\'s screensDir)' };
  const mark = wordmarkFile(order, { 'brand-dir': deps.brandDir },
    concept);
  // an order that names a logo must have it: the page is not built with
  // a text stand-in for the client's mark
  if (!mark && (concept.logo || keptLogos(order).length)) {
    return { refusal: 'the order\'s wordmark file is not on this machine '
      + '(set the order\'s brandDir)' };
  }
  const files = [...(mark ? [mark] : []), ...screens.found.map((s) =>
    s.file)];
  const films = motionFiles(order);
  const page = designRich(order)?.routes?.find((r) => r.kind !== 'live-3d')
    ?.page ?? 'index.html';
  files.push(...films);
  const uses = [films.length && `the motion files stand once, on ${page} `
    + 'alone: one <video> with the still as its poster, preload="none", '
    + 'controls, never autoplay, and a data-src <source> each for the phone '
    + 'file (media="(max-width: 767px)") and the desktop file',
  mark && 'the header shows the wordmark file as an image',
    screens.found.length && 'the screen files are real screenshots of the '
      + 'product, shown where the concept names them, each with a '
      + 'descriptive alt'].filter(Boolean);
  return { files, note: uses.length ? '\n\nUse these files as they are, '
    + `never redrawn or altered: ${uses.join('; ')}.` : '' };
}
