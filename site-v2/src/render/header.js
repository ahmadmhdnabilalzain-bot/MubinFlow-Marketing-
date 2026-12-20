import { esc } from "./util.js";
import { built } from "../content/products.js";

// A button only where its page is built (LEDGER 4kl).
function cta(t, attrs) {
  const href = built(`${t.prefix}/contact/`);
  return href ? `<a ${attrs} href="${href}">
      <span>${esc(t.cta)}</span></a>` : "";
}

export function header(t) {
  const { ui } = t;
  const links = t.nav.map(([h, l], k) =>
    `<li><a href="${h}" style="--k:${k}">${esc(l)}</a></li>`).join("");
  return `
<header class="bar" id="bar">
  <a class="bar__logo" href="${t.prefix || ""}/" aria-label="${esc(ui.home)}">
    <img src="/brand/mubinflow-wordmark-paper.svg" alt="" role="presentation"
    width="145" height="20"></a>
  <span class="bar__progress" aria-hidden="true"></span>
  <div class="bar__end">
    <a class="bar__lang" href="${t.other.href}"
      lang="${t.lang === "ar" ? "en" : "ar"}"
      hreflang="${t.lang === "ar" ? "en" : "ar"}">${esc(t.other.label)}</a>
    ${cta(t, 'class="btn btn--bar" data-magnet')}
    <button class="bar__menu" type="button" aria-expanded="false"
      aria-controls="drawer" data-menu><span>${esc(ui.menu)}</span>
      <i aria-hidden="true"></i></button>
  </div>
</header>
<div class="drawer" id="drawer" role="dialog" aria-modal="true"
  aria-label="${esc(ui.menu)}" hidden>
  <button class="drawer__close" type="button" data-menu-close>
    <span>${esc(ui.close)}</span></button>
  <ul class="drawer__list">${links}</ul>
  ${cta(t, 'class="btn"')}
  <a class="bar__lang" href="${t.other.href}"
    lang="${t.lang === "ar" ? "en" : "ar"}">${esc(t.other.label)}</a>
  <img class="drawer__prev drawer__prev--marketing" alt=""
    role="presentation"
    src="/products/mubinflow-marketing-work-page.webp"
    width="780" height="520">
  <img class="drawer__prev drawer__prev--insurance" alt=""
    role="presentation"
    src="/products/mubinflow-insurance-brokers-renewals-desk.webp"
    width="1440" height="500">
</div>`;
}
