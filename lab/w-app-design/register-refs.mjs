// Files the app reference set (w-app-design) as an `app` group in
// org/reference-floor.json and as entries in org/visual-evidence.json.
// Pictures stay out of git (4mg): paths are from lab/w-app-design/refs
// and lab/w-app-visual-2/rivals, hashed in the two .sha256 lists.
// Idempotent. Usage: node lab/w-app-design/register-refs.mjs
import fs from 'node:fs';

const R = 'lab/w-app-design/refs';
const V = 'lab/w-app-visual-2/rivals';
const SETS = [
  ['app-linear', 'https://linear.app', [[`${R}/linear-home`, 'home'],
    [`${R}/linear-pricing`, 'pricing']]],
  ['app-stripe', 'https://stripe.com', [[`${R}/stripe-billing`,
    'billing'], [`${R}/stripe-payments`, 'payments']]],
  ['app-notion', 'https://www.notion.com', [[`${R}/notion-home`, 'home'],
    [`${R}/notion-product`, 'product']]],
  ['app-vercel', 'https://vercel.com', [[`${R}/vercel-home`, 'home'],
    [`${R}/vercel-templates`, 'templates']]],
  ['app-mercury', 'https://mercury.com', [[`${R}/mercury-home`, 'home'],
    [`${R}/mercury-pricing`, 'pricing']]],
  ['app-arc', 'https://arc.net', [[`${R}/arc-home`, 'home']]],
  ['app-framer', 'https://www.framer.com', [[`${R}/framer-home`, 'home'],
    [`${R}/framer-pricing`, 'pricing']]],
  ['app-feedbird', 'https://feedbird.com', [[`${V}/feedbird.com-pricing`,
    'plan builder']]],
  ['app-99dollarsocial', 'https://99dollarsocial.com',
    [[`${V}/99dollarsocial.com`, 'plan card']]],
];
const NOT_RECORDED = 'captured as still pictures; no recording was made';
const pic = (dirs, names) => dirs.flatMap(([d]) => names
  .map((n) => `${d}/${n}.png`)).filter((p) => fs.existsSync(p));
/** Two measured facts per aspect, read from the capture's own files. */
const readJson = (f) => fs.existsSync(f)
  ? JSON.parse(fs.readFileSync(f, 'utf8')) : {};
function facts(dirs) {
  const [d] = dirs[0];
  const m = readJson(`${d}/manifest.json`);
  const b = readJson(`${d}/brand.json`);
  const v = (size) => (m.views ?? []).find((x) => x.size === size);
  const dv = v('desktop'); const pv = v('phone');
  const pal = (b.colour?.palette ?? []).slice(0, 3).map((c) => c.hex);
  const nav = (dv?.sections ?? []).find((x) => x.role === 'header');
  const fam = JSON.stringify(b.font ?? {}).slice(0, 90);
  const none = 'the capture holds no manifest for this page';
  return { copy: [`title: ${m.structure?.meta?.title ?? none}`,
      `description: ${(m.structure?.meta?.description ?? none)
        .slice(0, 110)}`],
    type: [`fonts as computed: ${fam}`, `corner radius: ${
      JSON.stringify(b.radius ?? {}).slice(0, 60)}`],
    colour: [`palette by share: ${pal.join(', ') || none}`,
      `accent: ${b.colour?.accent ?? 'none read'}`],
    layout: [`desktop page ${dv?.pageHeightPx ?? '?'} px tall`,
      `${dv?.sections?.length ?? '?'} sections at 1440 wide`],
    phone: [`phone page ${pv?.pageHeightPx ?? '?'} px tall at 390`,
      `${pv?.sections?.length ?? '?'} sections on the phone`],
    menus: [`header links: ${(nav?.links ?? []).length}`,
      `header text: ${(nav?.text ?? none).slice(0, 80)}`],
    shared: [`page weight ${m.measures?.transferKb ?? '?'} KB`,
      `${(dv?.sections ?? []).length} measured sections`] };
}
const aspects = (dirs) => {
  const f = facts(dirs);
  const d1 = pic(dirs, ['desktop-first']);
  const df = pic(dirs, ['desktop-full']);
  const ph = pic(dirs, ['phone-first', 'phone-full']);
  const clip = (t) => String(t).slice(0, 58);
  const ok = (ps, note, k) => ps.length ? { pictures: ps,
    notes: [note, ...(f[k] ?? f.shared)].slice(0, 3).map(clip) }
    : { absent: 'no picture of this aspect was captured' };
  return { copy: ok(d1, 'headline and calls to action', 'copy'),
    imagery: ok(df, 'pictures and product shots down the page'),
    type: ok(d1, 'type scale and pairing', 'type'),
    colour: ok(d1, 'palette and surface colours', 'colour'),
    layout: ok(df, 'grid, rhythm and density', 'layout'),
    icons: ok(d1, 'icon style and use'),
    texture: ok(df, 'surface, depth, glow, grain'),
    templates: ok(df, 'repeated cards and sections'),
    menus: ok([...d1, ...ph], 'header and phone navigation', 'menus'),
    phone: ok(ph, 'the page at 390 wide', 'phone'),
    forms: { absent: 'no form among the captured public pages' },
    arabic: { absent: 'English-only public pages; no Arabic or RTL view' },
    motion: { absent: NOT_RECORDED }, interaction: { absent: NOT_RECORDED },
    speed: { absent: NOT_RECORDED } };
};
const ev = JSON.parse(fs.readFileSync('org/visual-evidence.json', 'utf8'));
for (const [id, url, dirs] of SETS) {
  const pages = dirs.map(([d, label], i) => ({ label,
    kind: i === 0 ? 'home' : label, url,
    pictures: pic([[d]], ['desktop-first', 'desktop-full', 'phone-first',
      'phone-full']) }));
  const entry = { id, source: 'app', pictureSource: 'capture',
    category: 'app', date: '2026-12-17', url,
    pictures: pages.flatMap((p) => p.pictures), mapKinds: {}, pages,
    aspects: aspects(dirs) };
  const at = ev.entries.findIndex((e) => e.id === id);
  if (at >= 0) ev.entries[at] = entry; else ev.entries.push(entry);
}
fs.writeFileSync('org/visual-evidence.json',
  JSON.stringify(ev, null, 1) + '\n');
// org/reference-floor.json (kind, aspects, the `app` group) was edited
// once by hand in the same text form; this script does not rewrite it.
console.log(`registered ${SETS.length} app references`);
