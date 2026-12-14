// Scroll reveals. Elements start visible; the CSS only hides them while
// html[data-motion] is set, and this adds `.in` as they enter view.
let observer;

export function initReveal() {
  const items = [...document.querySelectorAll('.reveal')];
  items.forEach((el, i) => el.style.setProperty('--i', String(i % 3)));
  if (!('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('in'));
    return;
  }
  observer?.disconnect();
  observer = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('in');
      observer.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  items.filter((el) => !el.classList.contains('in'))
    .forEach((el) => observer.observe(el));
}

// Data-saver: ask the browser for smaller candidates from each srcset.
export function liteSizes(on) {
  for (const s of document.querySelectorAll('[data-lite-sizes]')) {
    if (!s.dataset.fullSizes) s.dataset.fullSizes = s.sizes;
    s.sizes = on ? s.dataset.liteSizes : s.dataset.fullSizes;
  }
}
