// Text side of the scroll: chapter reveals, the HUD counter, chips.
export function setupUI(cfg) {
  const $ = (s) => [...document.querySelectorAll(s)];
  const chaps = $('.chap');
  const chips = chaps.map((c) => c.querySelector('.chip'));
  const hudN = document.getElementById('hud-n');
  const hudT = document.getElementById('hud-t');
  const heroCopy = document.querySelector('.chap-hero .copy');
  const hero = document.querySelector('.chap-hero');
  let cur = -1;
  const pad = (n) => String(n).padStart(2, '0');

  const io = new IntersectionObserver((es) => es.forEach((e) => {
    e.target.classList.toggle('in', e.isIntersecting);
  }), { rootMargin: '0px 0px -38% 0px' });
  $('.chap-piece .card, .chap-close .copy').forEach((el) => {
    el.classList.add('reveal'); io.observe(el);
  });

  const update = (p, y, chipState) => {
    const f = Math.min(1, y / (hero.offsetHeight * 0.65));
    heroCopy.style.transform = `translateY(${-70 * f}px)`;
    heroCopy.style.opacity = String(1 - f);
    chipState.forEach((c, i) => {
      const el = chips[i];
      if (!el) return;
      el.style.opacity = c.v;
      el.style.transform = `scale(${0.94 + 0.06 * (c.v - 0.25) / 0.75})`;
    });
    const idx = Math.min(5, Math.round(p * 5));
    if (idx === cur) return;
    cur = idx;
    const piece = Math.min(idx, 4);
    hudN.textContent = pad(piece + 1);
    hudT.textContent = cfg.tags[piece];
  };
  return { chips, update };
}
