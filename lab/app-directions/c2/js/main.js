/* Boot, router, shell. One scene for the whole session: a screen
   change swaps the glass panel and pushes the camera in. */
import { start, step, clock, REDUCED, Spring, onTick } from "./anim.js";
import * as scene from "./scene.js";
import { t, getLang, setLang } from "./i18n.js";
import { h, $, $$, icon, enter, glide } from "./ui.js";
import { VIEWS } from "./views/index.js";
import { stateBlock } from "./views/states.js";

const col = $("#col");
const q = new URLSearchParams(location.search);
let current = null;

function langSwitch() {
  const el = h(`<div class="seg" role="group" aria-label="${t("ui.lang")}">
    <span class="thumb"></span>
    <button data-l="ar" lang="ar">العربية</button>
    <button data-l="en" lang="en">English</button></div>`);
  const on = getLang();
  $$("button", el).forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.l === on));
    b.onclick = () => {
      setLang(b.dataset.l);
      scene.setDir(on === "ar" ? 1 : -1);
      location.hash ? route(true) : route(true);
    };
  });
  requestAnimationFrame(() => {
    const act = $(`button[data-l="${on}"]`, el);
    if (act && act.offsetWidth) {
      const go = glide($(".thumb", el), act);
      document.fonts.ready.then(() => go(act, true));
    }
  });
  return el;
}

let TABS = null;
let TABS_LANG = "";
const markX = new Spring(0);
function tabs(view) {
  if (!TABS || TABS_LANG !== getLang()) {
    const items = [
      ["home", "home", "tab.home"],
      ["orders", "job", "tab.work"],
      ["messages", "chat", "tab.chat"],
      ["pay", "pay", "tab.pay"],
      ["support", "support", "tab.support"],
    ];
    TABS = h(
      `<nav class="tabs glass" aria-label="${t("tab.label")}"></nav>`,
    );
    items.forEach(([ic, id, key]) => {
      TABS.append(
        h(
          `<a href="#/${id}" data-id="${id}">${icon(ic)}` +
            `<span>${t(key)}</span></a>`,
        ),
      );
    });
    TABS.append(h('<i class="mark"></i>'));
    TABS_LANG = getLang();
    onTick(() => {
      const mk = $(".mark", TABS);
      if (mk) mk.style.transform = `translateX(${markX.x}px)`;
    });
    markX.set(0, true);
  }
  $$("a", TABS).forEach((a) => {
    if (a.dataset.id === view.tab) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  requestAnimationFrame(() => {
    const cur = $("a[aria-current]", TABS);
    if (cur) {
      const first = markX.x === 0 && markX.to === 0;
      markX.set(cur.offsetLeft + cur.offsetWidth / 2 - 2, first);
    }
  });
  return TABS;
}

function route(relayout) {
  const hash = (location.hash || "#/signin").slice(2);
  const [id, arg] = hash.split("/");
  const view = VIEWS[id] || VIEWS.signin;
  const ctx = {
    arg,
    q,
    go: (p) => {
      location.hash = "#/" + p;
    },
    t,
  };
  const dirn = getLang() === "ar" ? -1 : 1;
  scene.setDir(dirn);
  document.documentElement.style.setProperty(
    "--panel-w",
    (view.wide && innerWidth > 720 ? view.wide : 480) + "px",
  );
  col.replaceChildren();
  const panel = h('<section class="glass" id="panel"></section>');
  const body = h('<main class="scroll" id="body"></main>');
  const state = q.get("state");
  const head = view.bare
    ? null
    : h(`<header class="head">
    <img src="brand/mubinflow-wordmark-paper.png" alt="MubinFlow" height="14"
      style="height:14px;width:auto">
    <span class="av" aria-label="${t("ui.account")}">${t("ui.initial")}</span>
    </header>`);
  if (head) {
    head.insertBefore(langSwitch(), head.lastElementChild);
    panel.append(head);
  }
  panel.append(body);
  col.append(panel);
  if (!view.bare) col.append(tabs(view));
  const blocked =
    state && ["loading", "empty", "error"].includes(state) && view.tab;
  if (blocked) {
    body.append(stateBlock(state, view, ctx));
  } else {
    body.append(view.render(ctx));
    if (state === "offline") body.prepend(stateBlock("offline", view, ctx));
  }
  if (!blocked && view.mount) view.mount(body, ctx);
  scene.setView(view.focus ?? -1, { azim: view.azim });
  for (const r of view.rings ? view.rings(ctx) : []) scene.setRing(r.i, r);
  if (current !== id) $("#panel") && enter(panel);
  current = id;
  document.title = "MubinFlow · " + t("page." + (view.tab || "signin"));
  fitPanel(panel, body);
  requestAnimationFrame(() => scene.resize());
}

function fitPanel(panel, body) {
  const max = innerWidth <= 720 ? innerHeight * 0.44 : innerHeight - 232;
  body.style.maxHeight = max + "px";
}

addEventListener("hashchange", () => route());
addEventListener("resize", () => {
  scene.resize();
  const b = $("#body");
  if (b) fitPanel(null, b);
});
scene.init($("#gl"));
route();
const render = () => scene.render();
window.__mf = {
  step: (dt) => step(dt, render),
  manual: (v) => {
    clock.manual = v;
  },
  scene,
  route,
  t,
};
start(render);
