import { esc, tx, SIGN_UP, url, arrow } from "./html.mjs";

const CHECK = '<svg width="16" height="16" viewBox="0 0 16 16" '
  + 'aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.8" fill="none" '
  + 'stroke="currentColor" stroke-width="2" stroke-linecap="round" '
  + 'stroke-linejoin="round"/></svg>';

function front(c, d) {
  const h = c.hero;
  return `<div class="card c1"><div class="meta"><span>${esc(d.k)}</span>`
    + `<span class="chip">${esc(h.wait)}</span></div>`
    + `<h3>${esc(d.t)}</h3><p>${esc(d.p)}</p><div class="acts">`
    + `<span class="ok"><span class="a">${esc(h.ok)}</span>`
    + `<span class="b">${CHECK}${esc(h.done)}</span></span>`
    + `<span class="ask">${esc(h.ask)}</span></div></div>`;
}

const back = (i, d) => `<div class="card c${i}"><div class="meta">`
  + `<span>${esc(d.k)}</span><b>${esc(d.t)}</b></div></div>`;

/** The first screen: the idea and the stack of work to approve. */
export function hero(c) {
  const h = c.hero;
  return `<section id="hero" data-mount="hero" class="hero band-ink">`
    + `<div class="wrap"><div class="copy">`
    + `<p class="kicker">${esc(h.kicker)}</p><h1>${esc(h.h1)}</h1>`
    + `<p class="lead">${esc(h.lead)}</p><div class="cta-row">`
    + `<a class="btn" href="${SIGN_UP}">${esc(h.start)} ${arrow}</a>`
    + `<a class="link" href="${url(c.lang, "services")}">`
    + `${esc(h.prices)}</a></div><p class="hero-note">${tx(c, h.note)}`
    + `</p><p class="after"><b>${esc(h.after.h)}.</b> ${esc(h.after.p)}`
    + `</p></div><div class="desk" role="img" aria-label="${esc(h.eg)}">`
    + `<div class="stack" aria-hidden="true">`
    + back(3, h.cards[0]) + back(2, h.cards[1]) + front(c, h.cards[2])
    + `</div><p class="eg" aria-hidden="true">${esc(h.eg)}</p>`
    + `</div></div></section>`;
}
