// A small reveal on the Web Animations API: 14 px and a fade, once.
// Content shows without it; reduced motion shows everything at once.
export interface Env { reducedMotion: boolean }

export function reveal(root: ParentNode, env: Env, distance = 14,
  duration = 520): () => void {
  const items = [...root.querySelectorAll<HTMLElement>("[data-reveal]")];
  const show = (el: HTMLElement): void => { el.dataset.revealed = "true"; };
  if (env.reducedMotion || typeof IntersectionObserver === "undefined") {
    items.forEach(show);
    return () => undefined;
  }
  document.documentElement.classList.add("js-reveal");
  let n = 0;
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const el = e.target as HTMLElement;
      io.unobserve(el);
      show(el);
      el.animate([{ opacity: 0, transform: `translateY(${distance}px)` },
        { opacity: 1, transform: "none" }],
      { duration, delay: (n++ % 5) * 40, easing: "cubic-bezier(.2,.7,.2,1)",
        fill: "backwards" });
    }
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.1 });
  items.forEach((i) => io.observe(i));
  return () => { io.disconnect(); items.forEach(show); };
}
