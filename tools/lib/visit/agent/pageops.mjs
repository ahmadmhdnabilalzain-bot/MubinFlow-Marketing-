// Page work: opening an address (and leaving alone a site that turns us
// away), the frame rate and the name of what draws.
import { publicUrl, refusedBy } from './guards.mjs';

export const RENDERER = `(() => {
  const g = document.createElement('canvas').getContext('webgl2');
  const d = g && g.getExtension('WEBGL_debug_renderer_info');
  return d ? String(g.getParameter(d.UNMASKED_RENDERER_WEBGL)) : '';
})()`;

export const FPS = `new Promise((done) => {
  let n = 0; const start = performance.now();
  (function f(t) {
    if (t - start >= 2000) return done(Math.round(n * 1000 / (t - start)));
    n++; requestAnimationFrame(f);
  })(start);
  setTimeout(() => done(0), 6000);
})`;

/** Goes to `url` and waits for the page, at most `ms`. */
export async function go(m, url, ms = 30_000) {
  m.status = 0;
  await m.send('Page.navigate', { url });
  const end = m.clock() + ms;
  do { await m.sleep(500); }
  while (m.clock() < end
    && await m.evaluate('document.readyState') !== 'complete');
}

export async function open(m, address) {
  const url = publicUrl(address);
  await go(m, url);
  await m.sleep(1500);
  const title = await m.evaluate('document.title');
  const refused = refusedBy({ status: m.status, title });
  if (refused) {
    await go(m, 'about:blank', 3000);
    return { refused: `${new URL(url).host} is left alone: ${refused}` };
  }
  return { title, url: await m.evaluate('location.href'),
    status: m.status };
}
