import { esc, url, money, list, arrow, SIGN_UP, SIGN_IN, FAMILY }
  from "./html.mjs";
import { hero } from "./hero.mjs";

const wrap = (s) => `<div class="wrap">${s}</div>`;
const startBtn = (c, t) => `<a class="btn" href="${SIGN_UP}">`
  + `${esc(t ?? c.start)} ${arrow}</a>`;

function head(c, p) {
  return `<section class="page-head"><div class="wrap">`
    + `<p class="kicker">${esc(p.kicker)}</p><h1>${esc(p.h1)}</h1>`
    + `${p.lead ? `<p class="lead">${esc(p.lead)}</p>` : ""}</div>`
    + `</section>`;
}

function row(r) {
  return `<div class="row"><div><h3>${esc(r.n)}</h3>`
    + `<p>${esc(r.p)}</p>${list(r.l ?? [])}</div>${money(r.pr, r.per)}`
    + `</div>`;
}

function closing(c) {
  return `<section class="band-ink cta-band"><div class="wrap">`
    + `<h2>${esc(c.close.h2)}</h2><p class="lead">${esc(c.close.p)}</p>`
    + `<div class="cta-row">${startBtn(c)}</div></div></section>`;
}

const stepCards = (c) => c.steps.items.map((s) => `<li class="step`
  + `${s.you ? " is-you" : ""}"><h3>${esc(s.h)}</h3><p>${esc(s.p)}</p>`
  + `</li>`).join("");

const price = (r) => `<bdi class="num">AED ${r.pr}</bdi> ${esc(r.per)}`;

function homeRows(c) {
  const rows = c.services.groups.flatMap((g) => g.rows).slice(0, 7);
  return rows.map((r) => `<div class="row"><div><h3>${esc(r.n)}</h3>`
    + `<p>${esc(r.p)}</p></div>${money(r.pr, r.per)}</div>`).join("");
}

export function home(c) {
  const link = (u, t) => `<a class="btn sec" href="${u}">${esc(t)}</a>`;
  return hero(c)
    + `<section><div class="wrap"><p class="kicker">${esc(c.steps.kicker)}`
    + `</p><h2>${esc(c.steps.h2)}</h2><ol class="steps">${stepCards(c)}`
    + `</ol><div class="cta-row mt">`
    + link(url(c.lang, "how"), c.steps.more) + `</div></div></section>`
    + `<section class="band-soft"><div class="wrap"><p class="kicker">`
    + `${esc(c.svc.kicker)}</p><h2>${esc(c.svc.h2)}</h2>`
    + `<div class="rows">${homeRows(c)}</div>`
    + `<div class="cta-row mt">`
    + link(url(c.lang, "services"), c.svc.all) + `</div></div></section>`
    + `<section class="band-ink"><div class="wrap"><p class="kicker">`
    + `${esc(c.team.kicker)}</p><h2>${esc(c.team.h2)}</h2>`
    + `<p class="lead">${esc(c.team.p)}</p>${chips(c.team.roles)}`
    + `<div class="cta-row mt">`
    + link(url(c.lang, "about"), c.team.about) + `</div></div></section>`
    + `<section><div class="wrap"><p class="kicker">${esc(c.not.kicker)}`
    + `</p><h2>${esc(c.not.h2)}</h2><ul class="notes">`
    + c.not.items.map((i) => `<li>${esc(i)}</li>`).join("")
    + `</ul></div></section>` + closing(c);
}

const chips = (a) => `<ul class="chips">${a.map((r) => `<li>${esc(r)}`
  + `</li>`).join("")}</ul>`;

export function services(c) {
  const s = c.services;
  const groups = s.groups.map((g) => `<div class="group"><h2>${esc(g.h)}`
    + `</h2><div class="rows">${g.rows.map(row).join("")}</div></div>`)
    .join("");
  return head(c, s) + `<section class="tight"><div class="wrap">`
    + `${groups}<ul class="notes">${s.notes.map((n) => `<li>${esc(n)}`
    + `</li>`).join("")}</ul><p class="lead mt">`
    + `${esc(s.note2)}</p><div class="cta-row mt">`
    + `${startBtn(c, s.start)}</div></div></section>`;
}

export function how(c) {
  const h = c.how;
  return head(c, h) + `<section class="tight"><div class="wrap">`
    + `<ol class="steps">${h.blocks.map((b, i) => `<li class="step`
      + `${i === 3 ? " is-you" : ""}"><h3>${esc(b.h)}</h3><p>${esc(b.p)}`
      + `</p></li>`).join("")}</ol><div class="cta-row mt">${startBtn(c, h.cta)}</div></div>`
    + `</section>`;
}

export function about(c) {
  const a = c.about;
  return head(c, a) + `<section class="tight"><div class="wrap">`
    + `<div class="doc">${a.blocks.map((b) => `<h2>${esc(b.h)}</h2>`
      + `<p>${esc(b.p)}</p>`).join("")}</div><p class="callout">`
    + `${esc(a.family)} <a href="${FAMILY}" rel="noopener">`
    + `${esc(a.familyLink)} ↗</a></p></div></section>`;
}

export function contact(c) {
  const k = c.contact;
  const mail = process.env.CONTACT_EMAIL;
  const note = mail ? `<p><a href="mailto:${esc(mail)}">`
    + `<bdi class="num">${esc(mail)}</bdi></a></p>`
    : `<p class="pending">${esc(k.pending)}</p>`;
  return head(c, k) + `<section class="tight"><div class="wrap">`
    + `<div class="cta-row">${startBtn(c, k.start)}<a class="btn sec" `
    + `href="${SIGN_IN}">${esc(k.signin)}</a></div>`
    + `<div class="doc"><h2>${esc(k.h2)}</h2><p>${esc(k.p)}</p>`
    + `<ul>${[["services", 0], ["how", 1]].map(([p, i]) => `<li><a `
      + `href="${url(c.lang, p)}">${esc(k.links[i])}</a></li>`).join("")}`
    + `</ul>${note}<p class="pending">${esc(k.wired)}</p></div></div>`
    + `</section>`;
}

export function legal(c, key) {
  const p = c[key];
  const blocks = p.blocks.map((b) => `<h2>${esc(b.h)}</h2>`
    + list(b.l)).join("");
  return head(c, p) + `<section class="tight"><div class="wrap">`
    + `<div class="doc">${blocks}${p.pending
      ? `<p class="callout">${esc(p.pending)}</p>` : ""}</div></div>`
    + `</section>`;
}
