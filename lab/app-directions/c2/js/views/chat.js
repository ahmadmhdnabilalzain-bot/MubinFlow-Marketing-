/* Service chat: one thread per service with the same senior team. */
import { t } from "../i18n.js";
import { h, $, $$, icon } from "../ui.js";
import { SERVICES, TEAM } from "../data.js";

const WHO = [0, 1, 2, 3, 4];
export const chat = {
  id: "chat",
  tab: "chat",
  focus: 0,
  azim: 0.3,
  rings: () => [
    {
      i: 0,
      seg: 8,
      lit: [1, 1, 1, 1, 0, 0, 0, 0],
      label: t("sv1") + " · " + t("st.concepts"),
    },
  ],
  render(ctx) {
    const cur = +(ctx.q.get("svc") || 0);
    const who = TEAM[WHO[cur] % 5];
    const el = h(`<div class="chat">
      <div class="chead"><button class="pill sel" id="sel" aria-expanded="false"
        aria-haspopup="listbox"><span id="selTxt">${t(SERVICES[cur].key)}</span>
        <span class="flip down">${icon("chevron", "s")}</span></button>
        <span class="st"><span class="dot
        on"></span>${t("ch.online")}</span></div>
      <div class="menu glass" id="menu" role="listbox" hidden>
        ${SERVICES.map(
          (s, i) => `<button role="option" data-i="${i}"
          aria-selected="${i === cur}">${t(s.key)}</button>`,
        ).join("")}</div>
      <div class="msgs scroll" id="msgs" role="log" aria-live="polite"></div>
      <div class="quick" id="quick"></div>
      <form class="composer" id="cf"><button type="button" class="ic-btn press"
        aria-label="${t("ch.attach")}">${icon("clip")}</button>
        <label class="sr" for="tx">${t("ch.label")}</label>
        <input class="input" id="tx" placeholder="${t("ch.ph")}"
        autocomplete="off">
        <button class="pill pri send press" aria-label="${t("ch.send")}">
          <span class="flip">${icon("send")}</span></button></form></div>`);
    el.dataset.cur = cur;
    el.dataset.who = who.k;
    return el;
  },
  mount(root, ctx) {
    let cur = +root.querySelector(".chat").dataset.cur;
    const msgs = $("#msgs", root),
      menu = $("#menu", root);
    const offline = ctx.q.get("state") === "offline";
    const bub = (txt, me, time, cls = "") => `<div class="m ${me ? "me" : ""}
      ${cls}"><span>${txt}</span>${time ? `<small>${time}</small>` : ""}</div>`;
    const paint = (extra = "") => {
      const who = TEAM[cur % 5];
      let h2 = `<div class="who"><span class="av">${t("tm." + who.k +
        ".i")}</span>
        <span class="grow"><span class="fs3">${t("tm." + who.k + ".n")}</span>
        <span class="fs2 t2">${t("tm." + who.k)}</span></span></div>`;
      if (cur === 0) {
        h2 +=
          bub(t("ch.m1"), 0, "10:12") +
          bub(t("ch.m2"), 1, "10:20") +
          bub(t("ch.m3"), 0, "10:24") +
          `<div class="m card"><span class="fs3">
          ${t("ch.cardT")}</span><span class="fs2 t2">${t("ch.cardD")}</span>
          <a class="pill pri" href="#/concepts">${t("ch.cardA")}</a></div>`;
      } else h2 += bub(t("ch.s" + cur), 0, "09:40");
      msgs.innerHTML = h2 + extra;
      msgs.scrollTop = msgs.scrollHeight;
      $("#quick", root).innerHTML =
        cur === 0
          ? [1, 2, 3]
              .map(
                (n) =>
                  `<button class="pill press" data-q="${n}">${t("ch.q" +
                    n)}</button>`,
              )
              .join("")
          : "";
      $$("#quick button", root).forEach((b) => {
        b.onclick = () => send(t("ch.q" + b.dataset.q));
      });
    };
    let extra = "";
    const send = (v) => {
      if (!v) return;
      $("#tx", root).value = "";
      extra += bub(
        v.replace(/</g, "&lt;"),
        1,
        t(offline ? "ch.queued" : "ch.now"),
        offline ? "queued" : "",
      );
      paint(extra);
      if (offline) return;
      msgs.insertAdjacentHTML(
        "beforeend",
        '<div class="typing" id="ty"><i></i><i></i><i></i></div>',
      );
      msgs.scrollTop = msgs.scrollHeight;
      setTimeout(() => {
        $("#ty", root)?.remove();
        extra += bub(t("ch.reply"), 0, t("ch.now"));
        paint(extra);
      }, 1300);
    };
    $("#cf", root).onsubmit = (e) => {
      e.preventDefault();
      send($("#tx", root).value.trim());
    };
    $("#sel", root).onclick = () => {
      menu.hidden = !menu.hidden;
      $("#sel", root).setAttribute("aria-expanded", String(!menu.hidden));
    };
    $$("#menu button", root).forEach((b) => {
      b.onclick = () => {
        cur = +b.dataset.i;
        extra = "";
        menu.hidden = true;
        $("#selTxt", root).textContent = t(SERVICES[cur].key);
        $$("#menu button", root).forEach((x) =>
          x.setAttribute("aria-selected", x === b),
        );
        paint();
      };
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !menu.hidden) {
        menu.hidden = true;
        $("#sel", root).setAttribute("aria-expanded", "false");
        $("#sel", root).focus();
      }
    });
    paint();
  },
};
