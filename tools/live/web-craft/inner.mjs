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
const table = (t, n) => `<table><caption>${t.set}</caption><thead><tr>`
  + `<th>${t.service}</th><th>${t.kinds[0]}</th><th>${t.kinds[2]}</th></tr>`
  + `</thead><tbody>${times(n, (i) => `<tr><th>${t.names[i]}</th><td>`
    + `${9 + (i * 5) % 11}:00</td><td>${t.kinds[i % 3]}</td></tr>`)}`
  + '</tbody></table>';
const spots = (t) => `<figure>${img(t, 1)}</figure><ol>`
  + [[48, 30], [30, 74], [72, 62]].map(([x, y], i) => `<li data-x="${x}" `
    + `data-y="${y}"><h3>${t.names[i]}</h3><p>${t.line}</p></li>`).join('')
  + '</ol>';
const item = (t) => (i) => `<li><h3>${t.names[i]}</h3><p>${t.line}</p></li>`;
const nums = (t) => `<table><caption>${t.set}</caption><thead><tr><th>`
  + `${t.service}</th><th>${t.all}</th></tr></thead><tbody>`
  + [12, 30, 18, 44, 26].map((n, i) => `<tr><th>${t.names[i]}</th><td>${n}`
    + '</td></tr>').join('') + '</tbody></table>';
const wa = (t, message) => `<a href="https://wa.me/97140000000" `
  + `data-message="${t.see}: ${message}">${t.see}</a>`;
const form = (t) => `<form action="/">${[0, 1, 2].map((i) => '<fieldset>'
  + `<legend>${t.kinds[i]}</legend><label>${t.names[i]}<input name="a${i}">`
  + `</label><label>${t.names[i + 3]}<input name="b${i}"></label>`
  + '</fieldset>').join('')}<button type="submit">${t.see}</button></form>`;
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
  'finish-picker': (t) => [`data-label="${t.set}"`, ['#5f7fa8', '#b0825a',
    '#5e9c90', '#7a6fa0'].map((c, i) => `<figure data-swatch="${c}">`
    + `${img(t, i)}<figcaption>${t.names[i]}</figcaption></figure>`)
    .join('')],
  'coverflow-stage': (t) => [`data-label="${t.set}"`, times(6, figure(t))],
  'swipe-deck': (t) => [`data-label="${t.set}"`, times(5, (i) =>
    `<article>${img(t, i)}<h3>${t.names[i]}</h3><p>${t.line}</p>`
    + '</article>')],
  'cube-turn': (t) => [`data-label="${t.set}"`, times(4, (i) =>
    `<article>${img(t, i)}<h3>${t.names[i]}</h3><p>${t.line}</p>`
    + '</article>')],
  'orbit-ring': (t) => [`data-label="${t.set}"`, times(8, figure(t))],
  'flip-board': (t) => [`data-label="${t.see}"`, table(t, 6)],
  'sort-table': (t) => ['', table(t, 7)],
  'iso-stack': (t) => ['', `<ol>${times(4, item(t))}</ol>`],
  'depth-timeline': (t) => ['', `<ol>${times(4, (i) => `<li><time>`
    + `${2019 + i * 2}</time><h3>${t.names[i]}</h3><p>${t.line}</p></li>`)}`
    + '</ol>'],
  'dial-select': (t) => [`data-label="${t.set}"`,
    `<ul>${times(6, item(t))}</ul>`],
  'tilt-tabs': (t) => ['', times(3, (i) => `<section data-tab="`
    + `${t.kinds[i]}"><h3>${t.names[i]}</h3><p>${t.long}</p></section>`)],
  'loupe-glass': (t) => ['', img(t, 3)],
  'hotspot-picture': (t) => ['', spots(t)],
  'column-towers': (t) => ['', nums(t)],
  'ring-share': (t) => ['', `<ul>${[40, 25, 20, 15].map((n, i) =>
    `<li data-value="${n}">${t.names[i]} ${n}%</li>`).join('')}</ul>`],
  'copy-card': (t) => [`data-label="${t.see}" data-done="${t.all}"`,
    `<dl>${times(3, (i) => `<div><dt>${t.kinds[i]}</dt><dd>`
      + `${t.names[i]}, ${t.service}</dd></div>`)}</dl>`],
  'visit-planner': (t) => ['', `<ul>${times(4, (i) => `<li>${t.names[i]}`
    + `</li>`)}</ul><ul><li>10:00</li><li>14:00</li><li>18:00</li></ul>`
    + wa(t, '{day} {time}')],
  'enquiry-tray': (t) => [`data-add="${t.all}" data-added="${t.set}"`,
    `<ul>${times(6, (i) => `<li>${t.names[i]}</li>`)}</ul>${wa(t,
      '{list}')}`],
  'step-wizard': (t) => ['', form(t)],
  'chat-answers': (t) => ['', `<dl>${times(4, (i) => `<dt>${t.names[i]}?`
    + `</dt><dd>${t.line}</dd>`)}</dl>`],
  'countdown-tiles': (t) => [`data-ended="${t.none}"`,
    '<time datetime="2027-03-01T18:00:00+04:00">2027-03-01 18:00</time>'],
  'wheel-picker': (t) => [`data-label="${t.set}"`,
    `<ul>${times(8, item(t))}</ul>`],
  'scroll-deck': (t) => ['', times(4, (i) => `<article><h3>${t.names[i]}`
    + `</h3><p>${t.line}</p>${img(t, i)}</article>`)],
  'fold-panels': (t) => [`data-label="${t.see}"`, times(3, (i) =>
    `<section>${img(t, i)}<h3>${t.names[i]}</h3><p>${t.line}</p></section>`)],
  'page-book': (t) => [`data-label="${t.set}"`, times(5, (i) =>
    `<article>${img(t, i)}<h3>${t.names[i]}</h3><p>${t.line}</p>`
    + '</article>')],
  'depth-window': (t) => ['', `<figure>${img(t, 1)}<figcaption><h3>`
    + `${t.names[1]}</h3><p>${t.line}</p></figcaption></figure>`],
  'floor-index': (t) => ['', `<ol>${times(5, (i) => `<li data-floor="`
    + `${4 - i}"><h3>${t.names[i]}</h3><p>${t.line}</p></li>`)}</ol>`],
  'spin-viewer': (t) => [`data-label="${t.see}"`, times(8, (i) =>
    img(t, i))],
  'filter-shuffle': (t) => [`data-all="${t.all}"`, times(8, (i) =>
    `<article data-kind="${t.kinds[i % 3]}">${img(t, i)}`
    + `<h3>${t.names[i]}</h3></article>`)],
};
