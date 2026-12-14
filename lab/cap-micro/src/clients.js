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

const pad = (n) => String(n).padStart(2, '0');

export function tile(c) {
  return `<a class="tile" href="#/client/${c.id}" data-id="${c.id}"
    data-kind="${c.kind}" data-light data-cursor="Open">
    <span class="no">${pad(c.id)}</span>
    <span class="nm">${c.name}</span>
    <span class="kd">${c.kind}</span>
    <span class="mr">${c.mrr}</span>
  </a>`;
}

export function detail(c) {
  return `<article class="detail">
    <a class="back" href="#/" data-cursor="Back">&larr; All clients</a>
    <div class="detail__hero" data-hero="${c.id}">
      <p class="eyebrow">${pad(c.id)} &middot; ${c.kind}</p>
      <h1>${c.name}</h1>
    </div>
    <dl class="stats">
      <div><dt>Monthly retainer</dt><dd>${c.mrr}</dd></div>
      <div><dt>Open invoices</dt><dd>${c.id % 3 + 1}</dd></div>
      <div><dt>Average days to pay</dt><dd>${18 + c.id * 3}</dd></div>
    </dl>
    <p class="lede">The name you pressed became this headline. Back
    returns it to its row, so you never lose your place.</p>
  </article>`;
}
