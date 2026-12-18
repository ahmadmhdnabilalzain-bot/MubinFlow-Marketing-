// Turns the captures in lab/w-ui-floor/rivals into pictures (webp, as
// the other evidence), their sha256 list, and the `ui-component` rows
// of org/visual-evidence.json. Aspects are studied from the capture's
// own measures (brand.json, aria.yaml, the manifest): nothing here is
// guessed. A page the capture refused is "not seen", never got round.
//   node lab/w-ui-floor/register-evidence.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const RIV = 'lab/w-ui-floor/rivals';
const DATE = '2026-12-18';
const { pages } = JSON.parse(fs.readFileSync(path.join(here,
  'pages.json'), 'utf8'));
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));

function webp(src, out, width) {
  fs.mkdirSync(path.dirname(out), { recursive: true });
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', src, '-vf',
    `scale='min(${width},iw)':-2`, '-c:v', 'libwebp', '-quality', '72',
    '-compression_level', '6', out]);
}

/** A capture's picture, filed as webp; its repository path or null. */
function file(ref, page, mode, what, src, width) {
  const abs = path.join(root, RIV, ref, `${page}-${mode}`, src);
  if (!fs.existsSync(abs)) return null;
  const rel = `${RIV}/${ref}/${page}-${mode}-${what}.webp`;
  webp(abs, path.join(root, rel), width);
  return rel;
}

const dir = (ref, page, mode) => path.join(root, RIV, ref,
  `${page}-${mode}`);
const has = (ref, page, mode) => fs.existsSync(path.join(dir(ref, page,
  mode), 'manifest.json'));

function sectionPic(ref, page, mode, size, role, nth = 0) {
  const m = read(path.join(dir(ref, page, mode), 'manifest.json'));
  const v = m.views.find((x) => x.size === size);
  const s = v.sections.filter((x) => x.role === role && x.picture)[nth];
  return s ? file(ref, page, mode, `${size[0]}-${role}${nth}`,
    s.picture, size === 'desktop' ? 1000 : 390) : null;
}

/** A note as the evidence keeps it: one line, or lines of at most 56. */
function wrap(text) {
  const out = [];
  let line = '';
  for (const w of text.split(' ')) {
    if (line && `${line} ${w}`.length > 56) { out.push(line); line = w; }
    else line = line ? `${line} ${w}` : w;
  }
  if (line) out.push(line);
  return out.length === 1 ? out[0] : out;
}

const count = (y, re) => (y.match(re) ?? []).length;

function measures(ref, page, mode) {
  const d = dir(ref, page, mode);
  const b = read(path.join(d, 'brand.json'));
  const m = read(path.join(d, 'manifest.json'));
  const y = fs.readFileSync(path.join(d, 'aria.yaml'), 'utf8');
  const fam = (f) => `${f.family} ${f.sizes.join('/')}px`
    + ` weight ${f.weights.join('/')}`;
  const view = (s) => m.views.find((v) => v.size === s);
  return { b, y, fam,
    pal: b.colour.palette.slice(0, 4).map((p) => `${p.hex} `
      + `${Math.round(p.share * 100)}%`).join(', '),
    desk: view('desktop'), phone: view('phone'),
    radii: b.radius.common.slice(0, 3).map((r) => `${r.px}px`).join(', '),
    links: count(y, /- link "/g), buttons: count(y, /- button "/g),
    imgs: count(y, /- img/g), navs: count(y, /- navigation/g),
    fields: count(y, /- (textbox|combobox|checkbox|radio|switch|"?slider)/g),
    bg: b.colour.background };
}

function entry(ref) {
  const mine = pages.filter((p) => p.ref === ref
    && has(ref, p.page, 'light') && has(ref, p.page, 'dark'));
  if (mine.length === 0) return null;
  const pg = mine.map((p) => {
    const pics = [file(ref, p.page, 'light', 'd1', 'desktop-first.png', 1000),
      file(ref, p.page, 'dark', 'd1', 'desktop-first.png', 1000),
      file(ref, p.page, 'light', 'p1', 'phone-first.png', 390),
      file(ref, p.page, 'dark', 'p1', 'phone-first.png', 390)];
    return { label: p.page, kind: p.page, url: p.url,
      pictures: pics.filter(Boolean) };
  });
  const [a, b2, c] = [mine[0], mine[1] ?? mine[0], mine[2] ?? mine[0]];
  const M = (p, mode = 'light') => measures(ref, p.page, mode);
  const [m1, m2, m3] = [M(a), M(b2), M(c)];
  const dk = M(b2, 'dark');
  const pic = (...x) => [sectionPic(...x)].filter(Boolean);
  const aspect = (pictures, notes) => ({ pictures,
    notes: notes.map(wrap) });
  const aspects = {
    type: aspect(pic(ref, a.page, 'light', 'desktop', 'hero'),
      [`Headings ${m1.fam(m1.b.font.headings)}; body `
        + `${m1.fam(m1.b.font.body)}.`,
      `Buttons ${m1.fam(m1.b.font.buttons)}.`]),
    colour: aspect(pic(ref, b2.page, 'dark', 'desktop', 'hero'),
      [`Light palette: ${m1.pal}.`, `Dark page ground ${dk.bg}, light `
        + `${m1.bg}.`]),
    layout: aspect(pic(ref, c.page, 'light', 'desktop', 'band', 1),
      [`${a.page}: desktop ${m1.desk.pageHeightPx}px tall, phone `
        + `${m1.phone.pageHeightPx}px.`,
      `${c.page}: desktop ${m3.desk.pageHeightPx}px tall in `
        + `${m3.desk.sections.length} sections.`]),
    icons: aspect(pic(ref, a.page, 'light', 'desktop', 'header'),
      [`${a.page} first capture has ${m1.imgs} icon or picture nodes `
        + `in its structure.`, `${b2.page} has ${m2.imgs}.`]),
    texture: aspect(pic(ref, b2.page, 'dark', 'desktop', 'band', 0),
      [`Corners most used on ${a.page}: ${m1.radii}.`,
        `Corners most used on ${b2.page}: ${m2.radii}.`]),
    menus: aspect(pic(ref, a.page, 'light', 'phone', 'header'),
      [`${a.page}: ${m1.navs} navigation regions, ${m1.links} links, `
        + `${m1.buttons} buttons.`, `${c.page}: ${m3.links} links, `
        + `${m3.buttons} buttons.`]),
    forms: aspect(pic(ref, c.page, 'light', 'desktop', 'band', 0),
      [`${a.page}: ${m1.fields} form controls in the structure.`,
        `${c.page}: ${m3.fields} form controls, ${m3.buttons} buttons.`]),
  };
  const all = new Set(pg.flatMap((p) => p.pictures));
  for (const [k, v] of Object.entries(aspects)) {
    v.pictures = v.pictures.filter((x) => !all.has(x));
    if (v.pictures.length === 0) {
      aspects[k] = { absent: wrap('the capture cut no section picture '
        + `for ${k} on this site`) };
    }
  }
  const ABSENT = { copy: 'a component library page is judged on how '
    + 'its pieces look, not on its copy', imagery: 'the pieces are '
    + 'interface parts; imagery is scored on the five points',
  motion: 'judged from a recording, not for this kind',
  templates: 'components, not page templates', interaction: 'judged '
    + 'from a probe, not for this kind', arabic: 'no Arabic version '
    + 'of this library was offered', speed: 'not judged for this kind',
  phone: 'the phone pictures are part of the pages above' };
  for (const [k, v] of Object.entries(ABSENT)) {
    aspects[k] = { absent: wrap(v) };
  }
  return { id: ref, source: 'floor', category: 'website', date: DATE,
    url: pages.find((p) => p.ref === ref).url.replace(/\/[^/]*$/, ''),
    pictures: [...all], mapKinds: {}, missingKinds: { home: wrap('the '
      + 'library home page is a sales page; the component pages are '
      + 'what is judged here') }, pages: pg, aspects };
}

const refs = [...new Set(pages.map((p) => p.ref))];
const next = refs.map((r) => entry(r) ?? { id: r, source: 'floor',
  category: 'website', url: '', notSeen: { reason: wrap('Behind a sign-in: the '
  + 'capture was refused on every page it tried and was not got '
  + 'round.') }, pages: [] });
const evFile = path.join(root, 'org/visual-evidence.json');
const ev = read(evFile);
ev.entries = [...ev.entries.filter((e) => !refs.includes(e.id)), ...next];
fs.writeFileSync(evFile, JSON.stringify(ev, null, 1) + '\n');

const list = [];
for (const e of next) {
  for (const p of e.pictures ?? []) list.push(p);
  for (const p of e.pages ?? []) for (const q of p.pictures) list.push(q);
  for (const a of Object.values(e.aspects ?? {})) {
    for (const q of a.pictures ?? []) list.push(q);
  }
}
const lines = [...new Set(list)].sort().map((p) => crypto.createHash(
  'sha256').update(fs.readFileSync(path.join(root, p))).digest('hex')
  + `  ${p}`);
fs.writeFileSync(path.join(here, 'rivals.sha256'), lines.join('\n') + '\n');
console.log(`${next.length} rows, ${lines.length} pictures`);
