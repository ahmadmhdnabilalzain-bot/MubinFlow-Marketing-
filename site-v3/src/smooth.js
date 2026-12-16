import Lenis from "lenis";

export function smooth() {
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
  document.addEventListener("click", (e) => {
    const a = e.target.closest?.('a[href^="#"]');
    if (!a) return;
    const el = document.querySelector(a.getAttribute("href"));
    if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: -20 }); }
  });
  return lenis;
}
