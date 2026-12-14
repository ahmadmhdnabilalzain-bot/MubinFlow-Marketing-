import { roster } from '../src/roster.mjs';

export const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const head = (h, i, c) => (i === 3 && c.lang === 'en'
  ? esc(h).replace('decide', '<i class="serif">decide</i>') : esc(h));

export const nums = (c) => [...c.beats.map((b) => (b.w ? '' : b.n)),
  '31'].map((n, i) => (n ? `<span class="num" data-beat="${i + 1}" `
  + `aria-hidden="true">${n}</span>` : '')).join('');

export function workSection(c) {
  const w = c.work; const t = `<span class="wk-tag">${esc(w.tag)}</span>`;
  const [pk, ph, pl, pb] = w.post; const [ak, ah, ab] = w.ad;
  const [lk, ln, ls] = w.logo;
  return `<div class="work" data-beat="3" aria-hidden="true">
  <figure class="wk wk-post">${t}<p class="wk-k">${esc(pk)}</p>
   <p class="wk-h">${esc(ph)}</p><p class="wk-s">${esc(pl)}</p>
   <span class="wk-b">${esc(pb)}</span></figure>
  <figure class="wk wk-ad">${t}<p class="wk-k">${esc(ak)}</p>
   <p class="wk-h">${esc(ah)}</p><i class="wk-sun"></i>
   <span class="wk-b">${esc(ab)}</span></figure>
  <figure class="wk wk-logo">${t}<p class="wk-k">${esc(lk)}</p>
   <div class="wk-marks"><i class="wk-sq"><b></b></i>
   <i class="wk-ring"></i></div><p class="wk-n">${esc(ln)}</p>
   <p class="wk-s">${esc(ls)}</p>
   <div class="wk-bc"><i></i><i></i></div></figure></div>`;
}

export const beat = (b, i, c) => {
  const panel = i === 3 ? `<div class="approve" id="approve">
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
    + `<h2>${head(b.h, i, c)}</h2><p class="lede">${esc(b.p)}</p>`
    + `${list}${panel}</div>`;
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

// Reduced motion and no-scene path: the story as plain stacked text.
export function rmStory(c) {
  const bs = c.beats.map((b, i) => beat(b, i, c)
    .replace(' aria-hidden="true"', '').replace(/ id="[^"]+"/g, '')
    .replace('<div class="approve"', '<div hidden class="approve"'));
  const w = workSection(c).replace(' aria-hidden="true"', '');
  bs.splice(2, 0, w);
  return `<section class="rmstory" aria-label="${esc(c.stageLabel)}">`
    + `${bs.join('')}</section>`;
}
