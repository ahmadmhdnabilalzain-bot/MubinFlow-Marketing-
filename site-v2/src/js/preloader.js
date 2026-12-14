// A short count to 100 that waits for fonts and the scene (G36).
// The ceiling stays under the 2.5 s LCP budget; it can be skipped; it is
// not shown on a repeat visit or under reduced motion.
export const CEILING_MS = 2200;
const KEY = "mf-seen";

const seen = () => {
  try { return localStorage.getItem(KEY) === "1"; } catch { return false; }
};
const remember = () => {
  try { localStorage.setItem(KEY, "1"); } catch { /* storage blocked */ }
};

export function runPreloader({ ready, bare }) {
  const el = document.getElementById("pre");
  const root = document.documentElement;
  const finish = () => {
    root.classList.add("is-ready");
    if (el) { el.classList.add("is-done"); setTimeout(() => el.remove(), 900); }
    remember();
  };
  if (!el || seen() || bare) {
    if (el) el.remove();
    root.classList.add("is-ready");
    return;
  }
  el.hidden = false;
  const n = el.querySelector("[data-pre-n]");
  const t0 = performance.now();
  let done = false;
  const end = () => { if (!done) { done = true; finish(); } };
  el.querySelector("[data-pre-skip]").addEventListener("click", end);
  const tick = (now) => {
    const k = Math.min(1, (now - t0) / 1500);
    n.textContent = String(Math.round(100 * (1 - (1 - k) ** 3)));
    if (!done && k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  Promise.race([
    Promise.all([ready, document.fonts.ready, wait(1500)]),
    wait(CEILING_MS),
  ]).then(end);
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
