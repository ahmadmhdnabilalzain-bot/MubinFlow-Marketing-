import { esc, tx, fig, unit, url, list, arrow, SIGN_UP, SIGN_IN, FAMILY,
  contactUrl } from "./html.mjs";
import { hero } from "./hero.mjs";
import { companyLine } from "../content/company-line.mjs";

/** Every section is one mount point: a JS module may replace it later
 * by finding `[data-mount="name"]`. The markup inside is the fallback. */
const sec = (name, cls, inner) => `<section id="${name}" `
  + `data-mount="${name}"${cls ? ` class="${cls}"` : ""}>`
  + `<div class="wrap">${inner}</div></section>`;
const startBtn = (c, t) => `<a class="btn" href="${SIGN_UP}">`
  + `${esc(t ?? c.start)} ${arrow}</a>`;
const sec2 = (c, to, t) => `<a class="btn sec" href="${to}">${esc(t)}</a>`;

function head(c, p) {
  return `<section class="page-head" data-mount="head"><div class="wrap">`
    + `<p class="kicker">${esc(p.kicker)}</p><h1>${tx(c, p.h1)}</h1>`
    + `${p.lead ? `<p class="lead">${tx(c, p.lead)}</p>` : ""}</div>`
    + `</section>`;
}

/** One price row: name and price first, the unit under them, then
 * the description. `full` adds the detail list and its own Start. */
function row(c, r, full) {
  const go = full && !r.pr.startsWith("+")
    ? `<a class="go" href="${SIGN_UP}" aria-label="${esc(c.services.go)}: `
      + `${esc(r.n)}">${esc(c.services.go)} ${arrow}</a>` : "";
  return `<div class="row"><h3 class="n">${tx(c, r.n)}</h3>`
    + `<div class="f price">${fig(c, r.pr)}</div>`
    + `<p class="u">${unit(c, r.pr, r.per)}</p>`
    + `<div class="d"><p>${tx(c, r.p)}</p>`
    + `${full ? list(c, r.l ?? []) : ""}${go}</div></div>`;
}

const chips = (c, a) => `<ul class="chips">${a.map((r) => `<li>${esc(r)}`
  + `</li>`).join("")}</ul>`;

function trust(c) {
  const l = companyLine[c.lang];
  return `<div class="trust" data-mount="trust"><p>${tx(c, c.close.own)}`
    + `</p><p>${esc(l.made)} ${esc(l.licence)}.</p></div>`;
}

function closing(c) {
  return `<section id="close" data-mount="close" class="band-ink `
    + `cta-band"><div class="wrap"><h2>${esc(c.close.h2)}</h2>`
    + `<p class="lead">${esc(c.close.p)}</p><div class="cta-row">`
    + `${startBtn(c)}</div>${trust(c)}</div></section>`;
}

function rights(c) {
  const r = c.rights;
  const col = (k) => `<div><h3>${esc(r[k].h)}</h3>${list(c, r[k].l)}</div>`;
  return sec("rights", "band-soft", `<p class="kicker">${esc(r.kicker)}`
    + `</p><h2>${esc(r.h2)}</h2><div class="split">${col("you")}`
    + `${col("we")}</div><p class="lead mt">${tx(c, r.stop)}</p>`
    + `<div class="cta-row mt">${sec2(c, url(c.lang, "terms"), r.more)}`
    + `</div>`);
}

const stepCards = (c) => c.steps.items.map((s) => `<li class="step`
  + `${s.you ? " is-you" : ""}"><h3>${esc(s.h)}</h3><p>${esc(s.p)}</p>`
  + `</li>`).join("");

const homeRows = (c) => c.services.groups.flatMap((g) => g.rows)
  .slice(0, 7).map((r) => row(c, r, false)).join("");

export function home(c) {
  const to = (p) => url(c.lang, p);
  return hero(c)
    + sec("steps", "", `<p class="kicker">${esc(c.steps.kicker)}</p>`
      + `<h2>${esc(c.steps.h2)}</h2><ol class="steps">${stepCards(c)}`
      + `</ol><div class="cta-row mt">${sec2(c, to("how"),
        c.steps.more)}</div>`)
    + sec("prices", "band-soft", `<p class="kicker">${esc(c.svc.kicker)}`
      + `</p><h2>${esc(c.svc.h2)}</h2><div class="rows">${homeRows(c)}`
      + `</div><div class="cta-row mt">${startBtn(c)}`
      + `${sec2(c, to("services"), c.svc.all)}</div>`)
    + sec("team", "band-ink", `<p class="kicker">${esc(c.team.kicker)}`
      + `</p><h2>${esc(c.team.h2)}</h2><p class="lead">`
      + `${esc(c.team.p)}</p>${chips(c, c.team.roles)}<div `
      + `class="cta-row mt">${sec2(c, to("about"), c.team.about)}</div>`)
    + rights(c)
    + sec("rules", "", `<p class="kicker">${esc(c.not.kicker)}</p>`
      + `<h2>${esc(c.not.h2)}</h2><ul class="notes">`
      + c.not.items.map((i) => `<li>${tx(c, i)}</li>`).join("")
      + `</ul>`)
    + closing(c);
}

export function services(c) {
  const s = c.services;
  const groups = s.groups.map((g) => `<div class="group"><h2>${esc(g.h)}`
    + `</h2><div class="rows">${g.rows.map((r) => row(c, r, true))
      .join("")}</div></div>`).join("");
  return head(c, s) + sec("prices", "tight", `${groups}<div class="callout">`
    + `<h3>${esc(s.total.h)}</h3><p>${tx(c, s.total.p)}</p></div>`
    + `<ul class="notes">${s.notes.map((n) => `<li>${tx(c, n)}</li>`)
      .join("")}</ul><p class="lead mt">${esc(s.note2)}</p>`
    + `<div class="cta-row mt">${startBtn(c, s.start)}</div>`);
}

export function how(c) {
  const h = c.how;
  return head(c, h) + sec("steps", "tight",
    `<ol class="steps">${h.blocks.map((b, i) => `<li class="step`
      + `${i === 3 ? " is-you" : ""}"><h2>${esc(b.h)}</h2><p>${tx(c, b.p)}`
      + `</p></li>`).join("")}</ol><div class="cta-row mt">`
    + `${startBtn(c, h.cta)}</div>`) + rights(c);
}

export function about(c) {
  const a = c.about;
  return head(c, a) + sec("about", "tight", `<div class="doc">`
    + a.blocks.map((b) => `<h2>${esc(b.h)}</h2><p>${tx(c, b.p)}</p>`)
      .join("") + `</div><p class="callout">${esc(a.family)} `
    + `<a href="${FAMILY}" rel="noopener">${esc(a.familyLink)} ↗</a></p>`)
    + `<section class="band-ink cta-band" data-mount="trust"><div `
    + `class="wrap">${trust(c)}</div></section>`;
}

export function contact(c) {
  const k = c.contact;
  const mail = process.env.CONTACT_EMAIL;
  const to = { form: contactUrl(c.lang), start: SIGN_UP, in: SIGN_IN };
  const card = (r) => `<li class="route"><h2>${esc(r.h)}</h2>`
    + `<p>${esc(r.p)}</p><a class="btn${r.key === "start" ? "" : " sec"}" `
    + `href="${esc(to[r.key])}"${r.key === "form" ? ' rel="noopener"' : ""}`
    + `>${esc(r.a)} ${arrow}</a></li>`;
  const note = mail ? `<p class="mt">${esc(k.mail)} <a href="mailto:`
    + `${esc(mail)}"><bdi class="num">${esc(mail)}</bdi></a></p>` : "";
  return head(c, k) + sec("routes", "tight", `<ul class="routes">`
    + `${k.routes.map(card).join("")}</ul>${note}<p class="mt">`
    + `${esc(k.read)}: <a href="${url(c.lang, "services")}">`
    + `${esc(k.links[0])}</a> · <a href="${url(c.lang, "how")}">`
    + `${esc(k.links[1])}</a></p>`) + `<section class="band-ink cta-band" `
    + `data-mount="trust"><div class="wrap">${trust(c)}</div></section>`;
}

export function legal(c, key) {
  const p = c[key];
  const blocks = p.blocks.map((b) => `<h2>${esc(b.h)}</h2>`
    + list(c, b.l)).join("");
  return head(c, p) + sec("doc", "tight", `<div class="doc">${blocks}`
    + `${p.pending ? `<p class="callout">${esc(p.pending)}</p>` : ""}</div>`);
}
