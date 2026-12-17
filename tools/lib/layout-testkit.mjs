// Test helpers for the layout fingerprint (LEDGER 4mt): a capture
// manifest built from a print, and a re-skin of it (colours, words and
// logo swapped, structure kept). No picture and no site's own words.
const W = { desktop: 1440, phone: 390 };

const TARGET = { L: 0.25, C: 0.5, R: 0.75, M: 0.5, '-': 0.5 };

/** The pictures a section row stands for: one per column (a stack of
 * three for a list, two to a column for a two-column grid), placed so
 * that the columns fall apart by more than 8% of the width and their
 * mean centre is on the side asked for. */
function imgs(kind, cols, side, w, h) {
  const box = (x, y, bw) => ({ src: 'i.png', alt: '',
    box: { x: Math.round(x), y, w: Math.round(bw), h: Math.min(h, 300) } });
  if (cols === 0) return [];
  if (kind === 'media') return [box(TARGET[side] * w - 0.375 * w, 0,
    0.75 * w)];
  const gap = 0.1 * w;
  const start = TARGET[side] * w - 35 - ((cols - 1) * gap) / 2;
  const per = kind === 'list' ? 3 : kind === 'grid' && cols === 2 ? 2 : 1;
  return Array.from({ length: cols * per }, (_, k) => box(
    start + (k % cols) * gap, 0, 70));
}

/** A manifest whose sections give back `print` (rows of [kind, height,
 * columns, side]) when fingerprinted. Heights are shares of 10000px. */
export function manifestFromPrint(print, colours = ['#111', '#fff']) {
  const view = (size) => ({ size, viewport: { w: W[size], h: 900 },
    pageHeightPx: 10000, sections: print[size].map((r, i) => {
      const [kind, h, cols, side] = r;
      const px = Math.round(h * 10000);
      const form = kind === 'form';
      return { index: i + 1, box: { x: 0, y: 0, w: W[size], h: px },
        role: ['header', 'footer', 'hero'].includes(kind) ? kind : 'band',
        background: colours[i % 2], heading: 'Words',
        text: 'Copy', buttons: form || kind === 'hero' ? ['Go'] : [],
        links: kind === 'list' && !cols ? Array(6).fill(
          { text: 'Link', href: '/' }) : [],
        images: imgs(kind, cols, side, W[size], px) };
    }) });
  return { url: 'https://ours.example', views: [view('desktop'),
    view('phone')] };
}

/** The same structure with other colours, words, logo and pictures. */
export function reskin(manifest, colours = ['#c00', '#fe0']) {
  const out = JSON.parse(JSON.stringify(manifest));
  for (const v of out.views) {
    v.sections.forEach((s, i) => {
      s.background = colours[i % 2];
      s.heading = s.heading ? 'Other words' : '';
      s.text = 'Other copy';
      s.images.forEach((m) => { m.src = 'other.png'; m.alt = 'Other logo'; });
    });
  }
  return out;
}
