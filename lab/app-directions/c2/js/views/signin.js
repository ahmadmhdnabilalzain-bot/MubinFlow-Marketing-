import { t } from "../i18n.js";
import { h, $, $$, icon } from "../ui.js";

export const signin = {
  id: "signin",
  bare: true,
  focus: -1,
  rings: () => [0, 1, 2, 3, 4].map((i) => ({ i, seg: 1, lit: [0] })),
  render(ctx) {
    const el = h(`<div class="body signin">
      <img src="brand/mubinflow-wordmark-paper.svg" alt="MubinFlow"
        class="wm">
      <div class="title"><h1 class="fs5" id="h1">${t("sg.title")}</h1>
        <p class="sub" id="sub">${t("sg.sub")}</p></div>
      <form id="f1" novalidate class="form">
        <label class="fs2 t2" for="em">${t("sg.email")}</label>
        <input class="input" id="em" type="email" dir="ltr" inputmode="email"
          autocomplete="email" placeholder="${t("sg.ph")}">
        <p class="err fs2" id="err" hidden>${t("sg.err")}</p>
        <button class="pill pri full" type="submit">${t("sg.send")}
          <span class="flip">${icon("arrow", "s")}</span></button>
      </form>
      <form id="f2" hidden novalidate class="form">
        <p class="fs2 t2">${t("sg.sent")} <bdi dir="ltr" id="to"></bdi></p>
        <div class="code" dir="ltr" role="group" aria-label="${t("sg.code")}">
          ${[1, 2, 3, 4, 5, 6]
            .map(
              (n) => `<input inputmode="numeric"
            maxlength="1" aria-label="${n}" autocomplete="one-time-code">`,
            )
            .join("")}
        </div>
        <p class="err fs2" id="cerr" hidden role="alert">${t("sg.cerr")}</p>
        <button type="button" class="pill full"
        id="back">${t("sg.other")}</button>
      </form>
      <p class="fs1 t3">${t("sg.demo")}</p></div>`);
    return el;
  },
  mount(root, ctx) {
    const f1 = $("#f1", root),
      f2 = $("#f2", root),
      ins = $$(".code input", root);
    f1.onsubmit = (e) => {
      e.preventDefault();
      const v = $("#em", root).value.trim();
      const bad = !/^\S+@\S+\.\S+$/.test(v);
      $("#err", root).hidden = !bad;
      if (bad) {
        $("#em", root).focus();
        return;
      }
      $("#to", root).textContent = v;
      f1.hidden = true;
      f2.hidden = false;
      ins[0].focus();
    };
    $("#back", root).onclick = () => {
      f2.hidden = true;
      f1.hidden = false;
    };
    const check = () => {
      const v = ins.map((x) => x.value).join("");
      if (v.length < 6) return;
      if (v === "000000") {
        $("#cerr", root).hidden = false;
        return;
      }
      ctx.go("home");
    };
    ins.forEach((c, i) => {
      c.oninput = () => {
        c.value = c.value.replace(/\D/g, "");
        $("#cerr", root).hidden = true;
        if (c.value && ins[i + 1]) ins[i + 1].focus();
        check();
      };
      c.onkeydown = (e) => {
        if (e.key === "Backspace" && !c.value && ins[i - 1]) ins[i - 1].focus();
      };
    });
    if (ctx.q.get("step") === "code") {
      $("#to", root).textContent = "maryam@noor-atelier.example";
      f1.hidden = true;
      f2.hidden = false;
      "4829".split("").forEach((d, k) => {
        ins[k].value = d;
      });
    }
  },
};
