/* Support: FAQ and a request form. */
import { t } from "../i18n.js";
import { h, $, $$, icon } from "../ui.js";

export const support = {
  id: "support",
  tab: "support",
  focus: 4,
  azim: -0.3,
  rings: () => [{ i: 4, seg: 1, lit: [0.2], label: t("su.h") }],
  render() {
    return h(`<div class="body support">
      <div class="title"><h1 class="fs5">${t("su.h")}</h1><p
      class="sub">${t("su.sub")}</p></div>
      <section aria-labelledby="fq"><p class="fs3 t1" id="fq">${t("su.faq")}</p>
        <div class="faq">${[1, 2, 3, 4]
          .map(
            (n) => `<details><summary class="press">
          <span class="fs3">${t("su.q" + n)}</span>
          <span class="t3">+</span></summary>
          <p class="fs2 t2">${t("su.a" + n)}</p></details>`,
          )
          .join("")}</div></section>
      <form id="sf" novalidate class="form"><p class="fs3 t1">${t("su.new")}</p>
        <div class="seg wrap" role="group" aria-label="${t("su.topic")}"
        id="tp">
          ${[1, 2, 3, 4]
            .map(
              (
                n,
              ) =>
              `<button type="button" aria-pressed="${n === 1}" data-n="${n}">
          ${t("su.t" + n)}</button>`,
            )
            .join("")}</div>
        <label class="sr" for="sm">${t("su.msg")}</label>
        <textarea class="input" id="sm" placeholder="${t("su.ph")}"></textarea>
        <p class="err fs2" id="se" hidden role="alert">${t("su.err")}</p>
        <p class="st" id="so" hidden role="status"><span class="dot
        on"></span>${t("su.ok")}</p>
        <button class="pill pri full"
        type="submit">${t("su.send")}</button></form></div>`);
  },
  mount(root, ctx) {
    $$("#tp button", root).forEach((b) => {
      b.onclick = () =>
        $$("#tp button", root).forEach((x) =>
          x.setAttribute("aria-pressed", String(x === b)),
        );
    });
    $("#sf", root).onsubmit = (e) => {
      e.preventDefault();
      const bad = !$("#sm", root).value.trim();
      $("#se", root).hidden = !bad;
      if (bad) {
        $("#sm", root).focus();
        return;
      }
      $("#so", root).hidden = false;
      $("#sm", root).value = "";
    };
    if (ctx.q.get("state") === "sent") $("#so", root).hidden = false;
  },
};
