// In-page extractor: what a HorizonX editor or tool page offers.
// Runs inside the browser; returns plain JSON.
export function extractPage() {
  for (let i = 0; i < 12; i++) {
    const more = [...document.querySelectorAll('button')].filter((b) =>
      /^More .* controls/.test(b.innerText.trim())
      && b.getAttribute('aria-expanded') !== 'true');
    if (!more.length) break;
    more.forEach((b) => b.click());
  }
  const main = document.querySelector('main') || document.body;
  const q = (s) => [...main.querySelectorAll(s)];
  const txt = (e) => (e?.innerText || '').trim().replace(/\s+/g, ' ');
  const all = [...main.querySelectorAll('button, input[type=range]')];
  const group = (e) => {
    const i = all.indexOf(e);
    for (let j = i - 1; j >= 0; j--) {
      const t = txt(all[j]);
      if (all[j].tagName === 'BUTTON' && t && t.length < 24
        && !/·|Export|Reset|Copy|MCP|Image|Video|Assets|^More/.test(t)) {
        return t;
      }
    }
    return '';
  };
  const label = (e) => e.getAttribute('aria-label')
    || txt(e.closest('label')) || e.name || '';
  const ranges = q('input[type=range]').map((e) => ({
    label: label(e), min: +e.min, max: +e.max, step: e.step,
    value: e.value, group: group(e) }));
  const selects = q('select').map((e) => ({ label: label(e),
    options: [...e.options].map((o) => o.text).slice(0, 80),
    value: e.value }));
  const radios = {};
  q('input[type=radio]').forEach((e) => {
    (radios[e.name] ||= []).push(e.value); });
  const others = q('input:not([type=range]):not([type=radio]), textarea')
    .map((e) => ({ type: e.type, label: label(e), value: e.value
      .slice(0, 40) })).filter((o) => o.label || o.value);
  const buttons = q('button').map(txt).filter(Boolean).slice(0, 120);
  const meta = (n) => document.querySelector(`meta[name="${n}"]`)
    ?.content || '';
  const ld = [...document.querySelectorAll(
    'script[type="application/ld+json"]')].map((s) => {
    try { return JSON.parse(s.textContent); } catch { return null; }
  }).flat().flatMap((o) => o?.['@graph'] || [o]).filter(Boolean);
  const body = txt(main);
  const grab = (re) => [...new Set(body.match(re) || [])].slice(0, 12);
  return { title: document.title, h1: q('h1').map(txt),
    description: meta('description'),
    appType: ld.map((o) => o['@type']).filter(Boolean),
    ranges, selects, radios, others, buttons,
    exportButtons: buttons.filter((b) => /export|download|copy/i.test(b)),
    stacks: grab(/\b(React|Svelte|HTML|Vue|Next\.js|Tailwind|shadcn|CSS|SVG|Figma|PNG|MP4|WebM|GIF|GLB|OBJ|PDF|JPG|WebP)\b/g),
    canvases: q('canvas').length, videos: q('video').length,
    audios: q('audio').length, svgs: q('svg').length,
    headings: q('h2,h3').map(txt).filter(Boolean).slice(0, 30),
    intro: txt(q('h1')[0]?.parentElement).slice(0, 500),
    tierSnippets: [...new Set(body.match(
      /.{0,50}\b(Pro|Unlock|Upgrade|Premium|free)\b.{0,50}/gi) || [])]
      .slice(0, 8) };
}
