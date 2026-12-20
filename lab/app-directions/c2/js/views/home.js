import { t } from "../i18n.js";
import { h, $, $$, icon } from "../ui.js";
import { SERVICES } from "../data.js";
import { project } from "../scene.js";
import { onTick } from "../anim.js";

const LIVE = ["lv.1", "lv.2", "lv.3"];

export const home = {
  id: "home",
  tab: "home",
  focus: -1,
  rings: () =>
    SERVICES.map((s) => ({
      i: s.id,
      seg: 8,
      lit: Array.from({ length: 8 }, (_, k) =>
        Math.max(0, Math.min(1, s.prog * 8 - k)),
      ),
    })),
  render() {
    const rows = SERVICES.map(
      (s) => `<a class="row press" href="#/service/${s.id}">
      <span class="dot ${s.prog > 0.3 ? "on" : ""}"></span>
      <span class="grow"><span class="fs3 t1">${t(s.key)}</span>
      <span class="fs2 t2">${t(s.key + "s")}</span></span>
      <span class="flip t3">${icon("chevron", "s")}</span></a>`,
    ).join("");
    return h(`<div class="body home">
      <div class="title"><p class="fs5 t2">${t("hm.hello")}</p>
        <h1 class="fs5">${t("hm.work")}</h1></div>
      <div class="well lead">
        <p class="fs2 t2">${t("hm.wait")}</p>
        <h2 class="fs4">${t("hm.decT")}</h2>
        <p class="fs2 t2">${t("hm.decD")}</p>
        <a class="pill pri" href="#/concepts">${t("hm.decA")}
          <span class="flip">${icon("arrow", "s")}</span></a>
      </div>
      <section aria-labelledby="whr"><p class="fs2 t1"
      id="whr">${t("hm.where")}</p>
        <p class="fs2 t3">${t("hm.meta")}</p>
        <div class="track" role="img" aria-label="${t("hm.pAria")}">
          <i class="line"></i><i class="fill"></i><i class="node"></i>
          ${[1, 2, 3, 4].map((n) => `<span class="ph ${n === 2 ? "now" :
          ""}">${t("hm.p" + n)}</span>`).join("")}
        </div></section>
      <div class="st" id="live"><span class="dot on"></span>
        <span id="liveTxt" class="fs2">${t(LIVE[0])}</span></div>
      <section aria-labelledby="jmp"><p class="fs3 t1"
      id="jmp">${t("hm.jump")}</p>
        <div class="jump">
          <a class="well press" href="#/approve"><span
          class="fs2">${t("hm.j1")}</span>
            <span class="fs2 t2">2</span></a>
          <a class="well press" href="#/chat"><span
          class="fs2">${t("hm.j2")}</span>
            <span class="fs2 t2">1</span></a></div></section>
      <section aria-labelledby="svs"><p class="fs3 t1"
      id="svs">${t("hm.services")}</p>
        <div class="list">${rows}</div></section></div>`);
  },
  mount(root) {
    let i = 0,
      acc = 0;
    const el = $("#liveTxt", root);
    const stop = onTick((dt) => {
      acc += dt;
      if (acc > 7 && el.isConnected) {
        acc = 0;
        i = (i + 1) % LIVE.length;
        el.style.opacity = 0;
        setTimeout(() => {
          el.textContent = t(LIVE[i]);
          el.style.opacity = 1;
        }, 150);
      }
      if (!el.isConnected) stop();
    });
    el.style.transition = "opacity .15s ease-out";
    const lab = $("#labels");
    lab.replaceChildren();
    if (innerWidth > 720)
      SERVICES.forEach((s) =>
        lab.append(
          h(`<span class="tag fs1" data-i="${s.id}">${t(s.key)}</span>`),
        ),
      );
    const stopL = onTick(() => {
      if (!$("#labels .tag")) return stopL();
      $$("#labels .tag").forEach((tg) => {
        const p = project(+tg.dataset.i, 0.25);
        tg.style.transform = `translate(${p.x}px,${p.y}px) translate(-50%,0)`;
      });
    });
  },
};
