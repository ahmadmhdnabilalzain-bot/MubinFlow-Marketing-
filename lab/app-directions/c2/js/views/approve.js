/* Content approval: approve, comment, one free revision, a 48 h clock. */
import { t } from "../i18n.js";
import { h, $, $$, icon, fmt2 } from "../ui.js";
import { setRing } from "../scene.js";
import { onTick } from "../anim.js";

const IMG = ["1-1", "2-1", "3-1", "4-1", "5-1", "3-3"];
const hms = (s) =>
  `${fmt2(Math.floor(s / 3600))}:${fmt2(Math.floor((s % 3600) / 60))}:` +
  fmt2(s % 60);
const clockLabel = () => t("ap.clock") + " " + hms(st.left);
const st = {
  cur: 0,
  s: ["", "", "", "", "", ""],
  rev: 1,
  left: 47 * 3600 + 12 * 60 + 30,
};

export const approve = {
  id: "approve",
  tab: "job",
  focus: 2,
  azim: -0.2,
  rings: () => [
    {
      i: 2,
      seg: 1,
      lit: [st.left / (48 * 3600)],
      inv: true,
      label: clockLabel(),
    },
  ],
  render(ctx) {
    if (ctx.q.get("state") === "approved")
      st.s = ["ok", "ok", "ok", "", "", ""];
    return h(`<div class="body approve">
      <div class="title"><h1 class="fs5">${t("ap.h")}</h1>
        <p class="sub">${t("ap.sub")}</p></div>
      <div class="well clk"><span class="grow"><span class="fs2
      t2">${t("ap.clock")}</span>
        <span class="fs5 mono" id="clk"></span></span>
        <span class="fs2 t2" id="cnt"></span></div>
      <div class="list" id="posts"></div>
      <div class="detail" id="det"></div></div>`);
  },
  mount(root) {
    const clock = () => {
      const s = st.left,
        hh = Math.floor(s / 3600);
      $("#clk", root).textContent =
        `${fmt2(hh)}:${fmt2(Math.floor((s % 3600) / 60))}:${fmt2(s % 60)}`;
    };
    const paint = () => {
      const n = st.s.filter((x) => x === "ok").length;
      $("#cnt", root).textContent = t("ap.count")
        .replace("{n}", n)
        .replace("{t}", 6);
      $("#posts", root).innerHTML = st.s
        .map(
          (s, i) => `<button class="row post press"
        data-i="${i}" aria-current="${i === st.cur}"><img
        src="img/still-${IMG[i]}.jpg" alt="">
        <span class="grow"><span class="fs3">${t("ap.c" + (i + 1))}</span>
        <span class="fs2 t2">${t("ap.d" + (i + 1))}</span></span>
        <span class="st"><span class="dot ${s === "ok" ? "on" : ""}"></span>
        ${t(s === "ok" ? "ap.ok" : s === "rev" ? "ap.rev" : s === "cm" ?
        "ap.cm" : "ap.wait")}</span>
        </button>`,
        )
        .join("");
      $$(".post", root).forEach((b) => {
        b.onclick = () => {
          st.cur = +b.dataset.i;
          paint();
        };
      });
      const i = st.cur,
        s = st.s[i];
      $("#det", root).innerHTML =
        `<div class="dimg"><img src="img/still-${IMG[i]}.jpg" alt=""
          width="900" height="900">
        </div><p class="fs4">${t("ap.c" + (i + 1))}</p>
        <label class="sr" for="cm">${t("ap.cmL")}</label>
        <textarea class="input" id="cm"
        placeholder="${t("ap.cmPh")}"></textarea>
        <div class="acts"><button class="pill pri" id="ok" ${s === "ok" ?
        'aria-disabled="true"' : ""}>
          ${t("ap.approve")}</button><button class="pill"
          id="comment">${t("ap.comment")}</button>
        <button class="pill" id="rev" ${st.rev ? "" : 'aria-disabled="true"'}>
          ${t("ap.rev")} · ${st.rev ? t("ap.free") :
          t("ap.used")}</button></div>`;
      $("#ok", root).onclick = () => {
        st.s[i] = "ok";
        st.cur = Math.min(5, i + 1);
        paint();
      };
      $("#comment", root).onclick = () => {
        if ($("#cm", root).value.trim()) {
          st.s[i] = "cm";
          paint();
        } else $("#cm", root).focus();
      };
      $("#rev", root).onclick = () => {
        if (!st.rev) return;
        st.rev = 0;
        st.s[i] = "rev";
        paint();
      };
    };
    let acc = 0;
    const stop = onTick((dt) => {
      if (!root.isConnected) return stop();
      acc += dt;
      if (acc >= 1) {
        acc = 0;
        st.left -= 1;
        clock();
        setRing(2, {
          seg: 1,
          lit: [st.left / (48 * 3600)],
          inv: true,
          label: clockLabel(),
        });
      }
    });
    clock();
    paint();
  },
};
