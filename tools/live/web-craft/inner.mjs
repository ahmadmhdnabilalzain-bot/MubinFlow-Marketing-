// The markup of each craft block as a maker would write it.
export const FILES = Array.from({ length: 8 }, (_, i) =>
  `assets/p${i + 1}.svg`);
export const img = (t, i) => `<img src="${FILES[i % 8]}" `
  + `alt="${t.names[i % 8]}" width="800" height="1000">`;
export const times = (n, make) => Array.from({ length: n }, (_, i) =>
  make(i)).join('');
const link = (t, i) => `<a href="#p${i}">${t.names[i]}</a>`;
const figure = (t) => (i) => `<figure>${img(t, i)}<figcaption>${t.names[i]}`
  + '</figcaption></figure>';
const article = (t) => (i) => `<article><h3>${t.names[i]}</h3>`
  + `<p>${t.line}</p><div data-more><p>${t.long}</p></div></article>`;

// [attributes of the mount, its inner markup, the mount's tag]
export const INNER = {
  'drawer-menu': (t) => ['', times(6, (i) => link(t, i)), 'nav'],
  'command-find': (t) => [`data-label="${t.find}" data-empty="${t.none}"`,
    `<ul>${times(8, (i) => `<li>${link(t, i)}</li>`)}</ul>`],
  'shrink-header': (t) => ['', `<p>${t.brand}</p><nav>`
    + `${times(4, (i) => link(t, i))}</nav>`, 'header'],
  'bottom-sheet': (t) => [`data-label="${t.see}"`, `<h2>${t.service}</h2>`
    + `<p>${t.line}</p><div data-sheet><h3>${t.names[0]}</h3>`
    + `<p>${t.long}</p><p>${t.long}</p></div>`],
  'peek-card': (t) => ['', `<ul>${times(5, (i) => `<li><a href="#p${i}">`
    + `<span>${t.names[i]}</span>${img(t, i)}</a></li>`)}</ul>`],
  'card-expand': (t) => [`data-label="${t.see}"`, times(5, article(t))],
  'lightbox-flight': (t) => ['', times(7, figure(t))],
  'coverflow-stage': (t) => [`data-label="${t.set}"`, times(6, figure(t))],
  'swipe-deck': (t) => [`data-label="${t.set}"`, times(5, (i) =>
    `<article>${img(t, i)}<h3>${t.names[i]}</h3><p>${t.line}</p>`
    + '</article>')],
  'filter-shuffle': (t) => [`data-all="${t.all}"`, times(8, (i) =>
    `<article data-kind="${t.kinds[i % 3]}">${img(t, i)}`
    + `<h3>${t.names[i]}</h3></article>`)],
};
