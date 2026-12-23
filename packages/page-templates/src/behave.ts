/** The page's behaviour as a module for the React and Vite exports:
 * reveal on scroll, the tab buttons and the forms; reduced motion shows
 * all. */
export const MARKETING_BEHAVE = `import { wireForms } from "./send";

export function behave(r: HTMLElement) {
  r.classList.add("js");
  const unwire = wireForms(r);
  const q = matchMedia("(prefers-reduced-motion:reduce)");
  const els = r.querySelectorAll(".mt-rise");
  let o: IntersectionObserver | undefined;
  if (q.matches || !("IntersectionObserver" in window)) {
    els.forEach((e) => e.classList.add("in"));
  } else {
    o = new IntersectionObserver((a) => a.forEach((x) => {
      if (x.isIntersecting) { x.target.classList.add("in");
        o?.unobserve(x.target); }
    }), { threshold: 0.1 });
    els.forEach((e) => o?.observe(e));
  }
  const tabs = (e: Event) => {
    const b = (e.target as Element).closest("button");
    const g = (e.currentTarget as Element);
    if (!b) return;
    g.querySelectorAll("button").forEach((x) =>
      x.setAttribute("aria-pressed", String(x === b)));
  };
  const groups = r.querySelectorAll(".mt-tabs");
  groups.forEach((g) => g.addEventListener("click", tabs));
  return () => { unwire(); o?.disconnect();
    groups.forEach((g) => g.removeEventListener("click", tabs)); };
}
`;
