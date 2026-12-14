// Neutral, invented demo data. No real businesses.
export const CLIENTS = [
  { id: 1, name: 'Dunewood Cafe', kind: 'Hospitality',
    mrr: 'AED 4,200', hue: 28 },
  { id: 2, name: 'Sandline Freight', kind: 'Logistics',
    mrr: 'AED 9,800', hue: 214 },
  { id: 3, name: 'Palmstone Interiors', kind: 'Retail',
    mrr: 'AED 6,150', hue: 152 },
  { id: 4, name: 'Marsa Dental', kind: 'Health',
    mrr: 'AED 3,600', hue: 188 },
  { id: 5, name: 'Falaj Fresh', kind: 'Retail',
    mrr: 'AED 5,400', hue: 96 },
  { id: 6, name: 'Cinder Bakery', kind: 'Hospitality',
    mrr: 'AED 2,900', hue: 12 },
  { id: 7, name: 'Tidewater Marine', kind: 'Logistics',
    mrr: 'AED 11,300', hue: 236 },
  { id: 8, name: 'Oasis Movement', kind: 'Health',
    mrr: 'AED 4,750', hue: 322 },
];

const tone = (c) => `--h:${c.hue}`;

// Deterministic 14-month revenue series from the id (demo data).
function series(c) {
  let v = 40 + c.id * 4;
  return Array.from({ length: 14 }, (_, i) => {
    v += Math.sin(c.id * 3.1 + i * 0.9) * 9 + c.id * 0.9 + 2;
    return Math.max(10, v);
  });
}

// Real chart from real numbers: area + line + end dot.
export function spark(c, w = 240, h = 64) {
  const d = series(c);
  const lo = Math.min(...d), hi = Math.max(...d);
  const pts = d.map((v, i) => [(i / (d.length - 1)) * w,
    h - 6 - ((v - lo) / (hi - lo)) * (h - 14)]);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} `
    + p[1].toFixed(1)).join('');
  const end = pts[pts.length - 1];
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" aria-hidden="true"
    preserveAspectRatio="none"><path class="area"
    d="${line}L${w} ${h}L0 ${h}Z"/>
    <path class="line" d="${line}"/>
    <circle cx="${end[0]}" cy="${end[1]}" r="3.5"/></svg>`;
}

export function tile(c) {
  return `<a class="tile" href="#/client/${c.id}" data-id="${c.id}"
    data-kind="${c.kind}" data-light style="${tone(c)}">
    <span class="tile__kind">${c.kind}</span>
    <span class="tile__name">${c.name}</span>
    ${spark(c)}
    <span class="tile__meta">${c.mrr} a month</span>
  </a>`;
}

export function detail(c) {
  return `<article class="detail" style="${tone(c)}">
    <a class="back" href="#/">&larr; All clients</a>
    <div class="detail__hero" data-hero="${c.id}">
      <div><p class="eyebrow">${c.kind}</p><h1>${c.name}</h1></div>
      ${spark(c, 640, 140)}
    </div>
    <dl class="stats">
      <div><dt>Monthly retainer</dt><dd>${c.mrr}</dd></div>
      <div><dt>Open invoices</dt><dd>${c.id % 3 + 1}</dd></div>
      <div><dt>Avg. days to pay</dt><dd>${18 + c.id * 3}</dd></div>
    </dl>
    <p class="lede">The tile you pressed became this header, chart
    included. Back returns it to the same place.</p>
  </article>`;
}
