// Where a screen's example label stands. It is drawn by us, so the
// designer cannot move it: directly under its screen, the same on every
// frame; with no room there, across from the wordmark, in a free corner
// or on its own line beside the wordmark (a long product name left no
// room, 22 December).
import { MARGIN } from "./types";

/** Runs in the page once the words are fitted, before it is measured. */
export const PLACE_LABEL = `(() => {
  const label = document.querySelector(".label");
  const mark = document.querySelector(".mark");
  if (!label || !mark) return;
  const M = ${MARGIN}, H = document.body.clientHeight;
  const rectOf = (e) => { const q = e.getBoundingClientRect();
    return { l: q.left, t: q.top, r: q.right, b: q.bottom }; };
  const grown = (q, x, y) => ({ l: q.l - x, t: q.t - y, r: q.r + x,
    b: q.b + y });
  const meet = (a, b) => Math.min(a.r, b.r) > Math.max(a.l, b.l)
    && Math.min(a.b, b.b) > Math.max(a.t, b.t);
  const words = [...document.querySelectorAll(".stack .t")].map((e) => {
    const r = document.createRange(); r.selectNodeContents(e);
    const own = [...r.getClientRects()].filter((q) => q.width > 2);
    const box = rectOf(e);
    return own.length ? { ...box, l: Math.min(...own.map((q) => q.left)),
      r: Math.max(...own.map((q) => q.right)) } : box;
  });
  const screens = [...document.querySelectorAll(".pic.screen")].map(rectOf);
  const at = rectOf(mark);
  const free = (air) => {
    const q = rectOf(label);
    return !meet(q, grown(at, 24, 8))
      && !words.some((w) => meet(q, grown(w, 18, 42)))
      && !screens.some((s) => meet(q, grown(s, 0, air)))
      && q.t >= M - 2 && q.b <= H - M + 2;
  };
  const set = (v) => { for (const k of ["top", "bottom",
    "insetInlineStart", "insetInlineEnd"]) label.style[k] = v[k] ?? "auto";
  };
  const top = at.t < H / 2;
  const start = mark.style.insetInlineStart !== "";
  const side = start ? ["insetInlineEnd", "insetInlineStart"]
    : ["insetInlineStart", "insetInlineEnd"];
  const [near, far] = top ? ["top", "bottom"] : ["bottom", "top"];
  const px = (n) => n + "px";
  const beside = px(M + at.b - at.t + 16);
  const spots = [[near, px(M), 0], [far, px(M), 0], [far, px(M), 1],
    [near, beside, 1]];
  const s = screens[0];
  if (s) {
    const rtl = document.documentElement.dir === "rtl";
    const from = Math.max(M, rtl ? document.body.clientWidth - s.r : s.l);
    set({ top: px(s.b + 18), insetInlineStart: px(from) });
    if (free(4)) return;
  }
  // room to breathe under a screen first; a tight place only after that
  for (const air of [18, 4]) for (const [edge, gap, s] of spots) {
    set({ [edge]: gap, [side[s]]: px(M) });
    if (free(air)) return;
  }
  set({ [near]: px(M), [side[0]]: px(M) });
})()`;
