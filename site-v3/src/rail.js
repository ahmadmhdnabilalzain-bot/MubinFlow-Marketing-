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

// A pinned chooser: the live sectors stay one tap away after the hero.
export function pinChooser() {
  const src = document.querySelectorAll(".rail a");
  const nav = document.createElement("nav");
  nav.className = "pin";
  nav.setAttribute("aria-label", document.querySelector(".rail")
    .getAttribute("aria-label"));
  for (const a of src) nav.append(a.cloneNode(true));
  document.body.append(nav);
  const hero = document.querySelector(".hero");
  const state = { hero: true, end: false };
  const sync = () => nav.classList.toggle("show",
    !state.hero && !state.end);
  const watch = (el, key, th, margin = "0px") => new IntersectionObserver(
    ([e]) => { state[key] = e.isIntersecting; sync(); },
    { threshold: th, rootMargin: margin }).observe(el);
  watch(hero, "hero", 0.02);
  // gone before the light footer reaches the pill
  watch(document.querySelector(".company"), "end", 0, "0px 0px -150px 0px");
}
