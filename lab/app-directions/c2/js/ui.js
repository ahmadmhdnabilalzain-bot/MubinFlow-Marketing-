/* Small DOM helpers, hairline icons, shared-element glide. */
import { Spring, REDUCED, onTick } from "./anim.js";

const P = {
  home: "M4 11 12 4l8 7v9H4zM10 20v-6h4v6",
  orders: "M12 3 4 7v10l8 4 8-4V7zM4 7l8 4 8-4M12 11v10",
  messages: "M4 5h16v11H9l-5 4z",
  account: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6",
  pay: "M3 6h18v12H3zM3 10h18M7 15h3",
  support:
    "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3" +
    "c-.7.4-1 .9-1 1.7M12 17h.01",
  check: "M5 12.5l4.5 4.5L19 7.5",
  chevron: "M9 6l6 6-6 6",
  arrow: "M5 12h14M13 6l6 6-6 6",
  send: "M4 12 20 4l-5 16-3-7z",
  clip: "M8 12l6-6a3 3 0 0 1 4 4l-8 8a5 5 0 0 1-7-7l7-7",
  download: "M12 4v11M7 11l5 5 5-5M5 20h14",
  lock: "M5 11h14v9H5zM8 11V8a4 4 0 0 1 8 0v3",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
  plus: "M12 5v14M5 12h14",
  edit: "M4 20l1-4L16 5l3 3L8 19z",
  wifi:
    "M3 3l18 18M5 10a10 10 0 0 1 5-2.6M19 10a10 10 0 0 0-3.4-2.2" +
    "M8.5 13.5a5 5 0 0 1 6.5-.3M12 18h.01",
  alert: "M12 4l9 16H3zM12 10v4M12 17h.01",
  file: "M7 3h7l4 4v14H7zM14 3v4h4",
  close: "M6 6l12 12M18 6L6 18",
};
export function icon(n, cls = "") {
  return (
    `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">` +
    `<path d="${P[n]}"/></svg>`
  );
}

export function h(html) {
  const t = document.createElement("template");
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

export function $(sel, root = document) {
  return root.querySelector(sel);
}
export function $$(sel, root = document) {
  return [...root.querySelectorAll(sel)];
}

/** Spring-driven entry for a panel: rises 16 px and fades in. */
export function enter(el) {
  if (REDUCED) {
    el.style.opacity = 0;
    requestAnimationFrame(() => {
      el.style.transition = "opacity .15s ease-out";
      el.style.opacity = 1;
    });
    return;
  }
  const s = new Spring(0);
  s.set(1);
  el.style.opacity = 0;
  const off = onTick(() => {
    el.style.opacity = Math.max(0, Math.min(1, s.x));
    el.style.transform = `translateY(${(1 - s.x) * 16}px)`;
    if (s.settled) {
      off();
      el.style.transform = "";
      el.style.opacity = 1;
    }
  });
}

/** Shared element: one thumb that glides between positions. */
export function glide(thumb, target, firstJump) {
  const x = new Spring(0),
    w = new Spring(0);
  const apply = () => {
    thumb.style.insetInlineStart = x.x + "px";
    thumb.style.width = w.x + "px";
  };
  const go = (el, jump) => {
    const p = el.offsetParent || el.parentElement;
    const rtl = document.documentElement.dir === "rtl";
    const left = rtl
      ? p.clientWidth - el.offsetLeft - el.offsetWidth
      : el.offsetLeft;
    x.set(left, jump);
    w.set(el.offsetWidth, jump);
    apply();
  };
  onTick(() => {
    if (!x.settled || !w.settled) apply();
  });
  go(target, firstJump !== false);
  return go;
}

export function fmt2(n) {
  return String(n).padStart(2, "0");
}
