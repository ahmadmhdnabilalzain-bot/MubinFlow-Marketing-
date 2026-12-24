// One of three (LEDGER 5bb): a brand website carries live 3D, film, or
// 3D made in advance, and its plan says which and why. The plan is
// `rich-media.json` at the root of the built site:
//   { "routes": [{ "kind": "film", "why": "...", "from": "...",
//     "files": ["assets/hero.mp4"] }] }
// `from` names the made asset of the order (or the model) the files were
// rendered from. Live 3D needs no files. The check reads the plan and the
// built page; it cannot tell from a page whether a file was truly made
// for the order, only that it is the site's own and the page loads it.

export const KINDS = ['live-3d', 'film', 'made-3d'];
const FILM = /\.(mp4|webm|mov)$/i;
const MADE = /\.(mp4|webm|mov|webp|avif|jpe?g|png)$/i;

/** In the page: the plan, and every file the page holds or has loaded. */
export async function scanRich() {
  if (!/^https?:$/.test(location.protocol)) return { plan: null, loaded: [] };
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
  return { plan, loaded: [...new Set(held)] };
}

function routeFaults(route, scan, loaded) {
  const { kind, why, from, files } = route ?? {};
  if (!KINDS.includes(kind)) return [`unknown kind "${kind}"`];
  const out = [];
  if (!String(why ?? '').trim()) out.push(`${kind}: the plan says no why`);
  if (kind === 'live-3d') {
    if (!scan.canvases.some((c) => c.gl)) {
      out.push('live-3d: no large WebGL canvas on the page');
    }
    return out;
  }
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
    else if (!loaded.some((p) => p.endsWith(`/${f.replace(/^\.?\//, '')}`))) {
      out.push(`${kind}: the page does not load ${f}`);
    }
  }
  return out;
}

function planned(text) {
  if (text === null) return { fault: 'no rich-media.json' };
  try {
    const routes = JSON.parse(text).routes;
    return Array.isArray(routes) && routes.length > 0 ? { routes }
      : { fault: 'the plan names no route' };
  } catch (e) {
    return { fault: `rich-media.json is not JSON (${e.message})` };
  }
}

/** The check: `scan` is the canvas scan, `rich` is scanRich's answer. */
export function richMediaResult(rich, scan, brand = true) {
  const r = (status, evidence) => ({ id: 'rich media', status, evidence });
  if (!brand) return r('INFO', 'not a brand page');
  const { routes, fault } = planned(rich.plan);
  if (fault) {
    return r('FAIL', `${fault}; a brand site names live-3d, film or made-3d `
      + 'and why (5bb)');
  }
  const bad = routes.flatMap((x) => routeFaults(x, scan, rich.loaded));
  return r(bad.length ? 'FAIL' : 'PASS', bad.length ? bad.slice(0, 4)
    .join('; ') : `carries ${routes.map((x) => x.kind).join(' and ')}`);
}
