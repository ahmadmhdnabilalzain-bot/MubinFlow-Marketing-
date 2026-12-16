// Marks the sector that the page is showing in the hero rail.
export function watchRail() {
  const links = [...document.querySelectorAll(".rail a")];
  const seen = new Map();
  const io = new IntersectionObserver((list) => {
    for (const e of list) seen.set(e.target.id, e.isIntersecting);
    for (const a of links) {
      const on = seen.get(a.getAttribute("href").slice(1));
      if (on) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    }
  }, { rootMargin: "-45% 0px -45% 0px" });
  for (const a of links) {
    const t = document.querySelector(a.getAttribute("href"));
    if (t) io.observe(t);
  }
}
