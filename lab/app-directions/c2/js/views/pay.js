/* Payment: no amounts. A skeleton stands where the price-list figure
   will appear. States: ready, opening, waiting, confirmed, failed. */
import { t } from "../i18n.js";
import { h, $, $$, icon } from "../ui.js";
import { setRing } from "../scene.js";

const ITEMS = ["sv1", "sv2", "sv3", "sv4", "sv5"];
export const pay = {
  id: "pay",
  tab: "pay",
  focus: -1,
  rings: () =>
    [0, 1, 2, 3, 4].map((i) => ({
      i,
      seg: 1,
      lit: [1],
      label: t("sv" + (i + 1)),
    })),
  render() {
    return h(`<div class="body pay">
      <div class="title"><h1 class="fs5">${t("py.h")}</h1>
        <p class="sub">${t("py.sub")}</p></div>
      <div class="well stat" id="stat" aria-live="polite"></div>
      <section aria-labelledby="oh"><p class="fs3 t1"
      id="oh">${t("py.order")}</p>
        <div class="list">${ITEMS.map(
          (k) => `<div class="row"><span class="dot on">
          </span><span class="grow"><span class="fs3">${t(k)}</span>
          <span class="fs2 t2">${t("py." + k)}</span></span></div>`,
        ).join("")}
        </div></section>
      <div class="total"><div><p class="fs2 t1">${t("py.total")}</p>
        <p class="fs1 t3">${t("py.totalS")}</p></div>
        <div class="sk fig" role="img"
        aria-label="${t("py.total")}"></div></div>
      <ul class="how fs2 t2"><li>${icon("lock", "s")}${t("py.h1")}</li>
        <li>${icon("check", "s")}${t("py.h2")}</li>
        <li>${icon("pay", "s")}${t("py.h3")}</li></ul>
      <button class="pill pri full" id="go"></button></div>`);
  },
  mount(root, ctx) {
    let s = ctx.q.get("pay") || "ready",
      timers = [];
    const V = {
      ready: ["lock", "py.pay", "py.readyD"],
      opening: ["lock", "py.opening", "py.waitD"],
      waiting: ["clock", "py.wait", "py.waitD"],
      confirmed: ["check", "py.ok", "py.okD"],
      failed: ["alert", "py.fail", "py.failD"],
    };
    const paint = () => {
      const v = V[s],
        skel = s === "opening" || s === "waiting";
      $("#stat", root).innerHTML =
        `<div class="st">${icon(v[0])}<span class="fs3">
        ${t(s === "ready" ? "py.readyT" : v[1])}</span></div>
        ${skel ? '<div class="sk" style="width:70%"></div>' : ""}
        <p class="fs2 t2">${t(v[2])}</p>`;
      const b = $("#go", root);
      b.textContent = t(
        {
          ready: "py.pay",
          failed: "py.retry",
          confirmed: "py.receipt",
          opening: "py.opening",
          waiting: "py.wait",
        }[s],
      );
      b.classList.toggle("pri", s !== "confirmed");
      b.setAttribute("aria-disabled", String(skel));
    };
    $("#go", root).onclick = () => {
      if (s === "confirmed") {
        return;
      }
      s = "opening";
      paint();
      timers.push(
        setTimeout(() => {
          s = "waiting";
          paint();
          timers.push(
            setTimeout(() => {
              s = "confirmed";
              paint();
              [0, 1, 2, 3, 4].forEach((i) =>
                setRing(i, {
                  seg: 1,
                  lit: [1],
                  expand: true,
                  label: t("sv" + (i + 1)),
                }),
              );
            }, 1700),
          );
        }, 900),
      );
    };
    paint();
  },
};
