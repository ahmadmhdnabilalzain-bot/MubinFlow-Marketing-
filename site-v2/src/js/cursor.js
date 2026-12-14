// A lerp ring and magnetic actions, on a fine pointer only (G33, G34).
import { finePointer, reduced } from "./env.js";

const RADIUS = 48;   // px, the one magnetic radius (G34: 40 to 60)
const PULL = 0.3;

export function initCursor() {
  if (!finePointer() || reduced()) return;
  const ring = document.querySelector(".cursor");
  if (!ring) return;
  ring.hidden = false;
  document.documentElement.classList.add("cursor-live");
  const at = { x: 0, y: 0, tx: 0, ty: 0 };
  let last = performance.now();
  const loop = (now) => {
    const k = 1 - Math.exp(-14 * ((now - last) / 1000));
    last = now;
    at.x += (at.tx - at.x) * k;
    at.y += (at.ty - at.y) * k;
    ring.style.transform = `translate(${at.x}px, ${at.y}px)`;
    if (!document.hidden) requestAnimationFrame(loop);
  };
  addEventListener("pointermove", (e) => {
    at.tx = e.clientX; at.ty = e.clientY;
    ring.classList.add("is-on");
    ring.classList.toggle("is-hot", !!e.target.closest("a, button, summary"));
    magnets(e);
  }, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) return;
    last = performance.now();
    requestAnimationFrame(loop);
  });
  requestAnimationFrame(loop);
}

function magnets(e) {
  for (const el of document.querySelectorAll("[data-magnet]")) {
    const r = el.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    const reach = RADIUS + Math.max(r.width, r.height) / 2;
    const near = Math.hypot(dx, dy) < reach;
    el.style.transform = near
      ? `translate(${dx * PULL}px, ${dy * PULL}px)` : "";
  }
}
