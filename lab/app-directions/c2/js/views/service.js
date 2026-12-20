import { t } from "../i18n.js";
import { h, icon } from "../ui.js";
import { SERVICES, TEAM } from "../data.js";

export const service = {
  id: "service",
  tab: "home",
  get focus() {
    return +(location.hash.split("/")[2] || 0);
  },
  rings(ctx) {
    const i = +ctx.arg;
    const s = SERVICES[i];
    return [
      {
        i,
        seg: 8,
        lit: Array.from({ length: 8 }, (_, k) =>
          Math.max(0, Math.min(1, s.prog * 8 - k)),
        ),
        expand: true,
      label: t(s.key) + " · " + t("st." + s.st),
      },
    ];
  },
  render(ctx) {
    const i = +ctx.arg,
      s = SERVICES[i],
      who = TEAM[i % 5];
    return h(`<div class="body service">
      <a class="fs2 t2 back" href="#/home"><span class="flip">${icon("chevron",
      "s")}</span>
        ${t("svc.back")}</a>
      <div class="title"><p class="fs2 t2">${t("svc.orbit")} ${i + 1} / 5</p>
        <h1 class="fs5">${t(s.key)}</h1></div>
      <div class="st"><span class="dot on"></span><span>${t(s.key +
      "s")}</span></div>
      <div class="well"><p class="fs2 t2">${t("svc.next")}</p>
        <p class="fs3">${t(s.key + "n")}</p></div>
      <div class="row"><span class="av">${t("tm." + who.k + ".i")}</span>
        <span class="grow"><span class="fs3">${t("tm." + who.k + ".n")}</span>
        <span class="fs2 t2">${t("tm." + who.k)}</span></span></div>
      <a class="pill pri full" href="#/${s.to}">${t("svc.open")}
        <span class="flip">${icon("arrow", "s")}</span></a></div>`);
  },
};
