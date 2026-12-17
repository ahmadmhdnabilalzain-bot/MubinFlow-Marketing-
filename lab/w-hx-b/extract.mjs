// Turns cached /explore HTML into plain facts per page (no judging).
//   node extract.mjs <cacheDir> <slugs.txt> <out.json>
import fs from 'node:fs';
import path from 'node:path';

const decode = (s) => s.replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'")
  .replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

export function toLines(html) {
  const t = html
    .replace(/<(script|style|svg|noscript)[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(br|\/p|\/li|\/h\d|\/div|\/section|\/tr|\/button|\/a)>/gi,
      '\n')
    .replace(/<[^>]+>/g, '');
  return decode(t).split('\n').map((l) => l.trim()).filter(Boolean);
}

function block(lines, from, stops) {
  const i = lines.indexOf(from);
  if (i < 0) return [];
  const out = [];
  for (let j = i + 1; j < lines.length; j++) {
    if (stops.includes(lines[j])) break;
    out.push(lines[j]);
  }
  return out;
}

function ld(html) {
  for (const m of html.matchAll(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const j = JSON.parse(m[1]);
      if (j['@type'] === 'CreativeWork') return j;
    } catch { /* next block */ }
  }
  return {};
}

export function parse(slug, html) {
  if (html.startsWith('STATUS')) return { slug, status: html };
  const lines = toLines(html);
  const j = ld(html);
  const specs = {};
  for (const l of block(lines, 'Specs', ['Share this product', 'License'])) {
    const m = /^(Category|Subcategory|Format|Delivery|Updated|Stack|Stacks|Frameworks|Framework|Type|Size|Resolution|Duration|Pages|Screens|Licence)\s+(.+)$/.exec(l);
    if (m) specs[m[1]] = m[2];
    else specs[`_${Object.keys(specs).length}`] = l;
  }
  const mp3 = [...new Set(html.match(
    /https:\/\/cdn\.horizonx\.so\/[^"'\s\\)]+\.(?:mp3|wav|ogg|m4a)/g) || [])]
    .filter((u) => u.includes(`/${slug}/`));
  const media = [...new Set(html.match(
    /https:\/\/cdn\.horizonx\.so\/[^"'\s\\)]+\.(?:mp4|webm|glb|gltf|json)/g)
    || [])].filter((u) => u.includes(`/${slug}/`));
  const images = (j.image || []).length;
  const ovr = block(lines, 'Overview', ['Highlights', "What's included"]);
  return {
    slug,
    title: (/<title>([^<]*)<\/title>/.exec(html) || [])[1]
      ? decode(/<title>([^<]*)<\/title>/.exec(html)[1]) : '',
    name: j.name || '',
    summary: j.description || '',
    genre: j.genre || '',
    free: j.isAccessibleForFree === false ? false : null,
    access: j.conditionsOfAccess || '',
    images,
    overview: ovr.join(' '),
    highlights: block(lines, 'Highlights',
      ["What's included", 'Frequently asked questions']),
    included: block(lines, "What's included",
      ['Frequently asked questions', 'Specs']),
    specs,
    license: block(lines, 'License', ['Tags', 'From The Journal']),
    tags: (block(lines, 'Tags', ['From The Journal', 'Related products'])
      [0] || ''),
    badges: lines.slice(0, 60).filter((l) => ['Premium', 'New',
      'Free', 'Subscribe to download', 'Download'].includes(l)),
    perks: lines.slice(0, 80).filter((l) => /^(Instant access|Editable|Ready-to-use|Commercial|CC0|Source|Live|Free)/i.test(l)),
    audio: mp3, media,
    cat: (lines.find((l) => /^\/ (Library|.+)$/.test(l)) || ''),
    crumbs: lines.slice(lines.indexOf('Home'), lines.indexOf('Home') + 6),
  };
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const [cache, list, out] = process.argv.slice(2);
  const rows = fs.readFileSync(list, 'utf8').split('\n').filter(Boolean)
    .map((s) => parse(s, fs.readFileSync(path.join(cache, `${s}.html`),
      'utf8')));
  fs.writeFileSync(out, JSON.stringify(rows));
  console.log(`parsed ${rows.length}`);
}
