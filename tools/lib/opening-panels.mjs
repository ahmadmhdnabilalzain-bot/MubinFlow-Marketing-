// An opening that is entered ends on that thing's own full page at its own
// address, for every client (LEDGER 5cb). Each panel in the opening's hook
// is a link `<a data-mf-panel href="page.html">` holding its screen; the
// page must be built, open on that same picture, say more than the picture
// and lead back.
import fs from 'node:fs';
import path from 'node:path';

export const PANEL = 'data-mf-panel';

export const PANEL_NOTE = ' Where the visitor can go into a thing (a '
  + `product, a service), each is one <a ${PANEL} href="<its page>.html"> `
  + 'holding that thing\'s own picture: a page of this site, built whole, '
  + 'whose first picture is that same file, with its own heading, its '
  + 'sections and a link back to this page.';

const attr = (tag, name) => new RegExp(`\\s${name}="([^"]*)"`)
  .exec(tag)?.[1];
const firstPicture = (html) => attr(/<img\b[^>]*>/.exec(html)?.[0] ?? '',
  'src');
const LOCAL = /^(?![a-z]+:|\/\/|#)[^?#]+\.html$/i;

/** Why one panel leads to no full page of its own; [] when it does. */
function panelFaults(file, open, body) {
  const href = attr(open, 'href') ?? '';
  const said = `opening panel "${href || 'with no address'}"`;
  if (!LOCAL.test(href)) return [`${said}: leads to no page of this site`];
  const at = path.resolve(path.dirname(file), href);
  if (at === path.resolve(file)) return [`${said}: leads to the opening`];
  if (!fs.existsSync(at)) return [`${said}: that page is not built`];
  const page = fs.readFileSync(at, 'utf8');
  const seen = firstPicture(body);
  const first = firstPicture(page);
  const out = [];
  if (!seen || !first || path.basename(seen) !== path.basename(first)) {
    out.push(`${said}: the page does not open on the picture the panel `
      + `shows (${seen ?? 'none'} against ${first ?? 'none'})`);
  }
  if (!/<h1[\s>]/.test(page) || !/<h2[\s>]/.test(page)) {
    out.push(`${said}: the page has no heading and sections of its own`);
  }
  const back = [...page.matchAll(/<a\b[^>]*\shref="([^"#?]*)/g)]
    .some((m) => path.resolve(path.dirname(at), m[1]) === path.resolve(file));
  if (!back) out.push(`${said}: the page has no way back to the opening`);
  return out;
}

/** The faults of every panel of the opening page `file`. */
export function openingPanelFaults(file) {
  const html = fs.readFileSync(file, 'utf8');
  return [...html.matchAll(new RegExp(
    `(<a\\b[^>]*\\s${PANEL}\\b[^>]*>)([\\s\\S]*?)</a>`, 'g'))]
    .flatMap(([, open, body]) => panelFaults(file, open, body))
    .map((f) => `interaction: ${f} (5cb)`);
}
