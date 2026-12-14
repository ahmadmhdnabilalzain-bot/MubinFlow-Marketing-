import { roster } from '../src/roster.mjs';

export const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export const beat = (b, i, c) => {
  const panel = i === 2 ? `<div class="approve" id="approve">
   <p class="ap-k"><span class="dot"></span>${esc(c.approveK)}</p>
   <p class="ap-t">${esc(c.approveT)}</p>
   <div class="ap-b"><button type="button" class="btn btn-primary"
    id="btn-approve">${esc(c.approve)}</button>
    <button type="button" class="btn btn-ghost" id="btn-revise">
    ${esc(c.revise)}</button></div>
   <p class="ap-done" aria-live="polite" hidden>${esc(c.approved)}</p>
  </div>` : '';
  const list = b.l ? `<ul class="blist">${b.l.map((x) =>
    `<li>${esc(x)}</li>`).join('')}</ul>` : '';
  return `<div class="beat" data-beat="${i + 1}" aria-hidden="true">`
    + `<p class="kicker"><span>${b.n}</span> ${esc(b.k)}</p>`
    + `<h2>${esc(b.h)}</h2><p class="lede">${esc(b.p)}</p>${list}${panel}`
    + '</div>';
};

export function rosterSection(c) {
  let n = 0;
  const cols = roster[c.lang].map((g) => {
    const items = g.r.map((r) => {
      n++;
      return `<li style="--i:${n}"><b>${String(n).padStart(2, '0')}</b>`
        + `<span>${esc(r)}</span></li>`;
    }).join('');
    return `<div class="rcol"><h3>${esc(g.h)}</h3><ul>${items}</ul></div>`;
  }).join('');
  return `<section class="roster" id="team"><div class="wrap">
 <h2>${esc(c.rosterH)}</h2><p class="lede">${esc(c.rosterP)}</p>
 <div class="rgrid">${cols}</div></div></section>`;
}

export function pricesSection(c, signup) {
  const rows = c.rows.map((r) => `<li><span>${esc(r[0])}</span>`
    + `<b>${r[1]}</b><i>${esc(r[2])}</i></li>`).join('');
  return `<section class="prices" id="prices"><div class="wrap">
  <p class="eyebrow dark">${esc(c.pricesEyebrow)}</p>
  <h2>${esc(c.pricesH)}</h2><p class="lede">${esc(c.pricesP)}</p>
  <ul class="plist">${rows}</ul>
  <div class="cta"><a class="btn btn-solid" href="${signup}">
   <span>${esc(c.start)}</span></a></div></div></section>`;
}
