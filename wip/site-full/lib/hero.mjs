import { esc, SIGN_UP, url, arrow } from "./html.mjs";

const CHECK = '<svg width="16" height="16" viewBox="0 0 16 16" '
  + 'aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.8" fill="none" '
  + 'stroke="currentColor" stroke-width="2" stroke-linecap="round" '
  + 'stroke-linejoin="round"/></svg>';

function card(c, i, d, top) {
  const h = c.hero;
  const acts = top
    ? `<div class="acts"><span class="ok"><span class="a">${esc(h.ok)}`
      + `</span><span class="b">${CHECK}${esc(h.done)}</span></span>`
      + `<span class="ask">${esc(h.ask)}</span></div>`
    : "";
  return `<div class="card c${i}"><div class="meta"><span>${esc(d.k)}`
    + `</span></div><h3>${esc(d.t)}</h3><p>${esc(d.p)}</p>${acts}</div>`;
}

/** The first screen: the idea and the stack of work to approve. */
export function hero(c) {
  const h = c.hero;
  return `<section class="hero band-ink"><div class="wrap"><div>`
    + `<p class="kicker">${esc(h.kicker)}</p><h1>${esc(h.h1)}</h1>`
    + `<p class="lead">${esc(h.lead)}</p><div class="cta-row">`
    + `<a class="btn" href="/sign-up">${esc(h.start)} ${arrow}</a>`
    + `<a class="btn sec" href="${url(c.lang, "services")}">`
    + `${esc(h.prices)}</a></div><p class="hero-note">${esc(h.note)}`
    + `</p></div><div class="desk" role="img" aria-label="${esc(h.eg)}">`
    + `<div class="stack" aria-hidden="true">`
    + h.cards.map((d, i) => card(c, 3 - i, d, i === 2)).join("")
    + `</div><p class="eg" aria-hidden="true">${esc(h.eg)}</p>`
    + `</div></div></section>`;
}
