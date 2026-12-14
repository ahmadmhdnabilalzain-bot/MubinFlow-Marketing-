// Scroll progress through the pinned tour, and what each chapter shows.
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => {
  const k = clamp((x - a) / (b - a), 0, 1);
  return k * k * (3 - 2 * k);
};

export function createChapters(tour) {
  const items = [...tour.querySelectorAll(".chapter")];
  const index = tour.querySelector("[data-index]");
  const N = items.length;
  const read = () => {
    const r = tour.getBoundingClientRect();
    const span = Math.max(1, r.height - innerHeight);
    return clamp(-r.top / span, 0, 1);
  };
  const apply = (p) => {
    const t = p * (N - 1);
    items.forEach((el, i) => {
      const on = 1 - smooth(0.3, 0.7, Math.abs(t - i));
      el.style.setProperty("--on", on.toFixed(3));
      el.inert = on < 0.5;
    });
    if (index) index.textContent = String(Math.round(t) + 1);
  };
  return { read, apply, count: N };
}
