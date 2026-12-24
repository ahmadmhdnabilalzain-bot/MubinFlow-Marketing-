// One of three (LEDGER 5bb): a brand website carries live 3D, film, or
// 3D made in advance, and its plan says which and why. The plan is
// `rich-media.json` at the root of the built site:
//   { "routes": [{ "kind": "film", "why": "...", "from": "...",
//     "files": ["assets/hero.mp4"] }] }
// `from` names the made asset of the order (or the model) the files were
// rendered from. Live 3D needs no files. The check reads the plan and the
// built page; it cannot tell from a page whether a file was truly made
// for the order, only that it is the site's own and the page loads it.
// The SITE carries the depth: on its opening page and on the pages the
// plan names in `pages`. Policy, terms, booking, form and buying pages
// need none and are never failed for it.

export const KINDS = ['live-3d', 'film', 'made-3d'];
const FILM = /\.(mp4|webm|mov)$/i;
const MADE = /\.(mp4|webm|mov|webp|avif|jpe?g|png)$/i;

/** A page by its name in the site: home for an opening page. */
export function pageKey(at = '/') {
  const last = at.split('/').filter(Boolean).at(-1) ?? '';
  const key = last.replace(/\.html?$/i, '');
  return ['', 'index', 'en', 'ar'].includes(key) ? 'home' : key;
}
const NONE_NEEDED = new RegExp('(^|-)(privacy|terms|cookies?|policy|legal'
  + '|book|booking|contact|enquiry|form|apply|checkout|cart|basket|buy|pay'
  + '|payment|order)(-|$)', 'i');
/** Whether a page of this name is one that needs no depth. */
export const needsNone = (key) => NONE_NEEDED.test(key);

/** In the page: the plan, and every file the page holds or has loaded. */
export async function scanRich() {
  const path = location.pathname;
  if (!/^https?:$/.test(location.protocol)) {
    return { path, plan: null, loaded: [] };
  }
  const plan = await fetch(new URL('/rich-media.json', location.href))
    .then((x) => (x.ok ? x.text() : null));
  // Lazy files arrive when near: walk down the page before listing.
  for (let y = 0; y < document.body.scrollHeight; y += innerHeight) {
    scrollTo(0, y);
    await new Promise((done) => setTimeout(done, 120));
  }
  scrollTo(0, 0);
  const attrs = ['src', 'data-src', 'poster', 'srcset', 'data-srcset'];
  const held = [...document.querySelectorAll('video, source, img')]
    .flatMap((e) => attrs.map((a) => e.getAttribute(a) || ''))
    .flatMap((v) => v.split(',').map((s) => s.trim().split(/\s+/)[0]))
    .concat(performance.getEntriesByType('resource').map((e) => e.name))
    .filter(Boolean).map((u) => new URL(u, location.href))
    .filter((u) => u.origin === location.origin).map((u) => u.pathname);
  return { path, plan, loaded: [...new Set(held)] };
}

/** What is wrong with a route as written, on any page. */
function writtenFaults(route) {
  const { kind, why, from, files } = route ?? {};
  if (!KINDS.includes(kind)) return [`unknown kind "${kind}"`];
  const out = [];
  if (!String(why ?? '').trim()) out.push(`${kind}: the plan says no why`);
  if (kind === 'live-3d') return out;
  if (!String(from ?? '').trim()) {
    out.push(`${kind}: the plan does not name what the files were made from`);
  }
  if (!Array.isArray(files) || files.length === 0) {
    return [...out, `${kind}: the plan names no made file`];
  }
  const allowed = kind === 'film' ? FILM : MADE;
  for (const f of files) {
    if (/^([a-z]+:)?\/\//i.test(f)) out.push(`${kind}: ${f} is not the site's`);
    else if (!allowed.test(f)) out.push(`${kind}: ${f} is not a made file`);
    else if (/quick-look/i.test(f)) {
      out.push(`${kind}: ${f} is a quick look, not the full render`);
    }
  }
  return out;
}

/** Why this page does not carry this route; [] when it does. */
function pageFaults({ kind, files }, scan, loaded) {
  if (kind === 'live-3d') {
    return scan.canvases.some((c) => c.gl) ? []
      : ['live-3d: no large WebGL canvas on the page'];
  }
  return files.filter((f) => !loaded.some((p) => p
    .endsWith(`/${f.replace(/^\.?\//, '')}`)))
    .map((f) => `${kind}: the page does not load ${f}`);
}

function planned(text) {
  if (text === null) return { fault: 'no rich-media.json' };
  try {
    const { routes, pages } = JSON.parse(text);
    return Array.isArray(routes) && routes.length > 0
      ? { routes, pages: Array.isArray(pages) ? pages : [] }
      : { fault: 'the plan names no route' };
  } catch (e) {
    return { fault: `rich-media.json is not JSON (${e.message})` };
  }
}

/** The check: `scan` is the canvas scan, `rich` is scanRich's answer. */
export function richMediaResult(rich, scan, brand = true) {
  const r = (status, evidence) => ({ id: 'rich media', status, evidence });
  if (!brand) return r('INFO', 'not a brand page');
  const key = pageKey(rich.path);
  if (needsNone(key)) return r('PASS', `a ${key} page needs none (5bb)`);
  const { routes, pages, fault } = planned(rich.plan);
  if (fault) {
    return r('FAIL', `${fault}; a site we sell names live-3d, film or `
      + 'made-3d and why (5bb)');
  }
  const written = routes.flatMap(writtenFaults);
  if (written.length) return r('FAIL', written.slice(0, 4).join('; '));
  if (key !== 'home' && !pages.includes(key)) {
    return r('PASS', `the design does not name ${key}`);
  }
  // one of three: the page carries at least one of the planned routes
  const seen = routes.map((x) => pageFaults(x, scan, rich.loaded));
  const held = routes.filter((x, i) => !seen[i].length);
  return held.length
    ? r('PASS', `carries ${held.map((x) => x.kind).join(' and ')}`)
    : r('FAIL', seen.flat().slice(0, 4).join('; '));
}
