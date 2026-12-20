/* Five concepts, drawn as finished pages from rendered stills. The
   pick starts a 5-minute change window shown as a ring. */
import { t, getLang } from "../i18n.js";
import { h, $, $$, icon, fmt2 } from "../ui.js";
import { onTick } from "../anim.js";
import { setRing } from "../scene.js";

const PAL = [
  ["#E8D5B2", "#2A1E10", "#B8741F"],
  ["#0C0E12", "#EEF1F5", "#F7C948"],
  ["#173A2F", "#F2EEE2", "#BFE3C7"],
  ["#B84A2A", "#FFF1DC", "#FFD9A0"],
  ["#CBD5E0", "#18222C", "#6F86A3"],
];
const mmss = (s) => fmt2(Math.floor(s / 60)) + ":" + fmt2(s % 60);
const lab = () =>
  st.picked >= 0
    ? t("ring.win").replace("{t}", mmss(st.left))
    : t("ring.seen").replace("{n}", st.seen.filter(Boolean).length);
const st = { cur: 2, seen: [0, 0, 1, 0, 0], picked: -1, left: 300, ask: false };

function site(i) {
  const [bg, ink, ac] = PAL[i],
    n = i + 1;
  return `<div class="site" style="--bg:${bg};--ink:${ink};--ac:${ac}">
    <div class="snav"><b>NOOR</b></div>
    <div class="shero"><div class="stxt"><h3>${t("cn.sh" + n)}</h3>
      <p>${t("cn.sp")}</p><span class="scta">${t("cn.sc")}</span></div>
      <img src="img/still-${n}-1.jpg" alt="" width="1000" height="1250"></div>
    <div class="sgrid"><img src="img/still-${n}-2.jpg" alt=""
      width="900" height="900">
      <img src="img/still-${n}-3.jpg" alt="" width="900" height="900">
      <img src="img/still-${n}-1.jpg" alt="" width="1000" height="1250"
      class="c3"></div></div>`;
}

export const concepts = {
  id: "concepts",
  tab: "job",
  focus: 0,
  wide: 1120,
  azim: -0.25,
  rings: () => [{ i: 0, seg: 5, lit: st.seen, label: lab() }],
  render() {
    const th = [0, 1, 2, 3, 4]
      .map(
        (i) => `<button class="cth press" role="tab"
      data-i="${i}" aria-selected="${i === st.cur}" aria-label="${t("cn.n" + (i
      + 1))}">
      <img src="img/still-${i + 1}-1.jpg" alt="" width="1000"
        height="1250">
      </button>`,
      )
      .join("");
    return h(`<div class="body concepts">
      <div class="cl"><div class="pv" id="pv" tabindex="0"
        aria-label="${t("cn.pvA")}"></div></div>
      <div class="cr">
      <div class="title"><h1 class="fs5">${t("cn.h")}</h1>
        <p class="sub">${t("cn.sub")}</p></div>
      <div class="thumbs" role="tablist"
      aria-label="${t("cn.list")}">${th}</div>
      <div class="info" id="info"></div>
      <div class="win well" id="win" hidden></div></div></div>`);
  },
  mount(root, ctx) {
    const paint = () => {
      const i = st.cur,
        n = i + 1;
      st.seen[i] = 1;
      setRing(0, { seg: 5, lit: st.seen, expand: true, label: lab() });
      $$(".cth", root).forEach((b, k) =>
        b.setAttribute("aria-selected", k === i),
      );
      $("#pv", root).innerHTML = site(i);
      $("#pv", root).scrollTop = 0;
      $("#info", root).innerHTML = `<div class="row0"><div class="title">
        <p class="fs2 t2">${n} / 5 ${i === 2 ? "· " + t("cn.rec") : ""}</p>
        <h2 class="fs4">${t("cn.n" + n)}</h2></div></div>
        <p class="fs2 t2">${t("cn.t" + n)}</p>
        ${
          st.ask && st.picked < 0
            ? `<p class="fs3" role="alert">${t("cn.ask").replace("{n}",
                t("cn.n" + n))}</p>
        <button class="pill pri full" id="yes">${t("cn.yes")}</button>
        <button class="pill full" id="no">${t("cn.no")}</button>`
            : `<button class="pill pri full" id="pick" ${
                st.picked >= 0 ? 'aria-disabled="true"' : ""}>
          ${t(st.picked === i ? "cn.picked" : "cn.pick")}</button>`
        }`;
      const bind = (id, fn) => {
        const el = $(id, root);
        if (el) el.onclick = fn;
      };
      bind("#pick", () => {
        st.ask = true;
        paint();
        const y = $("#yes", root);
        if (y) y.focus();
      });
      bind("#yes", pick);
      bind("#no", () => {
        st.ask = false;
        paint();
      });
    };
    const pick = () => {
      if (st.picked >= 0) return;
      st.ask = false;
      st.picked = st.cur;
      st.left = ctx.q.get("state") === "window" ? 187 : 300;
      setRing(0, {
        seg: 1,
        lit: [1],
        inv: true,
        expand: true,
        label: lab(),
      });
      win();
      paint();
    };
    const win = () => {
      const w = $("#win", root);
      w.hidden = false;
      const m = Math.floor(st.left / 60),
        s = Math.floor(st.left % 60);
      w.innerHTML = `<div class="row0"><span class="grow"><span
        class="fs3">${t("cn.win")}</span>
        <span class="fs2 t2">${t("cn.winD")}</span></span>
        <span class="fs5 mono"
        aria-live="off">${fmt2(m)}:${fmt2(s)}</span></div>
        <button class="pill full" id="undo">${t("cn.undo")}</button>`;
      $("#undo", root).onclick = () => {
        st.picked = -1;
        w.hidden = true;
        setRing(0, { seg: 5, lit: st.seen, expand: true, label: lab() });
        paint();
      };
    };
    $$(".cth", root).forEach((b) => {
      b.onclick = () => {
        st.cur = +b.dataset.i;
        paint();
      };
    });
    let acc = 0;
    const stop = onTick((dt) => {
      if (!root.isConnected) return stop();
      if (st.picked < 0 || st.left <= 0) return;
      acc += dt;
      if (acc < 1) return;
      acc = 0;
      st.left -= 1;
      setRing(0, {
        seg: 1,
        lit: [st.left / 300],
        inv: true,
        label: lab(),
      });
      if (st.left <= 0) {
        $("#win", root).hidden = true;
        $("#pick", root).textContent = t("cn.locked");
      } else win();
    });
    if (ctx.q.get("state") === "window") {
      st.picked = st.cur;
      st.left = 187;
      win();
      setRing(0, {
        seg: 1,
        lit: [187 / 300],
        inv: true,
        label: lab(),
      });
    }
    paint();
  },
};
