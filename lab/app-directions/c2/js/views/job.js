/* Live job progress: stage, rounds of change, what the team did, and a
   held press for the final approval. */
import { t } from "../i18n.js";
import { h, $, $$, icon } from "../ui.js";
import { STAGES } from "../data.js";
import { setRing } from "../scene.js";
import { onTick } from "../anim.js";

const TIMES = ["10:42", "10:31", "09:58"];
const roundText = () =>
  t("jb.round").replace("{n}", Math.min(st.round + 1, 3));
const st = { round: 0, appr: false };
export const job = {
  id: "job",
  tab: "job",
  focus: 0,
  azim: 0.2,
  rings: () => [
    {
      i: 0,
      seg: 8,
      lit: [1, 1, 1, 1, 1, 0.5, 0, 0],
      label: t("jb.h") + " · " + t("st.review"),
    },
    {
      i: 1,
      seg: 3,
      lit: [st.round > 0 ? 1 : 0, 0, 0],
      label: roundText(),
    },
  ],
  render() {
    const stage = STAGES.map(
      (k, n) => `<li class="${n < 5 ? "done" : n === 5 ? "now" : ""}">
      <span class="dot ${n <= 5 ? "on" : ""}"></span><span>${t("st." +
      k)}</span></li>`,
    ).join("");
    return h(`<div class="body job">
      <div class="title"><p class="fs2 t2">${t("jb.dir")} ${t("cn.n3")}</p>
        <h1 class="fs5">${t("jb.h")}</h1></div>
      <div class="st"><span class="dot
      on"></span><span>${t("jb.live")}</span></div>
      <ol class="stages">${stage}</ol>
      <section aria-labelledby="ch"><p class="fs3 t1"
      id="ch">${t("jb.changes")}</p>
        <p class="fs2 t2" id="rl"></p>
        <label class="sr" for="rq">${t("jb.reqL")}</label>
        <textarea class="input" id="rq"
        placeholder="${t("jb.reqPh")}"></textarea>
        <button class="pill full" id="send">${t("jb.send")}</button>
        <p class="fs2 t2" id="sent" hidden></p></section>
      <section aria-labelledby="ac"><p class="fs3 t1" id="ac">${t("jb.act")}</p>
        <div class="list">${[1, 2, 3]
          .map(
            (n) => `<div class="row"><span class="grow">
          <span class="fs2">${t("jb.a" + n)}</span></span>
          <span class="fs1 t3">${TIMES[n - 1]}</span></div>`,
          )
          .join("")}
        </div></section>
      <section aria-labelledby="ap"><p class="fs3 t1"
      id="ap">${t("jb.appr")}</p>
        <p class="fs2 t2">${t("jb.apprP")}</p>
        <button class="pill pri full hold" id="hold"><span class="fill"
        id="fill"></span>
          <span class="lbl" id="hl">${t("jb.hold")}</span></button>
        <p class="fs1 t3" id="hh">${t("jb.holdH")}</p></section></div>`);
  },
  mount(root, ctx) {
    const rl = $("#rl", root),
      send = $("#send", root);
    const rounds = () => {
      const left = 3 - st.round;
      rl.textContent = left
        ? `${t("jb.round").replace("{n}", st.round + 1)} ·
          ${t("jb.left").replace("{n}", left)}`
        : t("jb.none");
      send.setAttribute("aria-disabled", String(!left));
    };
    send.onclick = () => {
      if (st.round >= 3 || !$("#rq", root).value.trim()) {
        $("#rq", root).focus();
        return;
      }
      st.round++;
      $("#rq", root).value = "";
      rounds();
      setRing(1, {
        seg: 3,
        lit: [1, st.round > 1 ? 1 : 0, st.round > 2 ? 1 : 0],
        expand: true,
        label: roundText(),
      });
      const s = $("#sent", root);
      s.hidden = false;
      s.textContent = t("jb.sent");
    };
    rounds();
    const hold = $("#hold", root),
      fill = $("#fill", root);
    let t0 = 0,
      on = false,
      el = 0;
    const stop = onTick((dt) => {
      if (!root.isConnected) return stop();
      if (!on) return;
      el += dt;
      fill.style.transform = `scaleX(${Math.min(1, el / 1.1)})`;
      if (el >= 1.1) {
        on = false;
        st.appr = true;
        hold.classList.add("ok");
        $("#hl", root).textContent = t("jb.approved");
        $("#hh", root).hidden = true;
        setRing(0, {
          seg: 8,
          lit: [1, 1, 1, 1, 1, 1, 1, 0.5],
          expand: true,
          label: t("jb.h") + " · " + t("st.approval"),
        });
      }
    });
    const begin = (e) => {
      if (st.appr) return;
      e.preventDefault();
      on = true;
      el = 0;
    };
    const end = () => {
      if (st.appr) return;
      on = false;
      el = 0;
      fill.style.transform = "scaleX(0)";
    };
    hold.addEventListener("pointerdown", begin);
    ["pointerup", "pointerleave", "pointercancel", "blur"].forEach((n) =>
      hold.addEventListener(n, end),
    );
    hold.addEventListener("keydown", (e) => {
      if ((e.key === " " || e.key === "Enter") && !e.repeat) begin(e);
    });
    hold.addEventListener("keyup", end);
    if (ctx.q.get("appr")) {
      st.appr = true;
      hold.classList.add("ok");
      fill.style.transform = "scaleX(1)";
      $("#hl", root).textContent = t("jb.approved");
      $("#hh", root).hidden = true;
    }
  },
};
