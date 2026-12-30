// Magnetic text links: within a short radius a link leans toward the
// pointer, and settles back on its own. Transform only.
export function magnetise(links, radius = 70, pull = 0.3) {
  if (matchMedia('(pointer: coarse)').matches) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const items = [...links].map((el) => ({ el, x: 0, y: 0, tx: 0, ty: 0 }));
  addEventListener('pointermove', (e) => {
    for (const it of items) {
      const b = it.el.getBoundingClientRect();
      const dx = e.clientX - (b.left + b.width / 2);
      const dy = e.clientY - (b.top + b.height / 2);
      const near = Math.hypot(dx, dy) < radius + b.width / 2;
      it.tx = near ? dx * pull : 0;
      it.ty = near ? dy * pull : 0;
    }
  });
  (function tick() {
    for (const it of items) {
      it.x += (it.tx - it.x) * 0.15;
      it.y += (it.ty - it.y) * 0.15;
      it.el.style.transform = `translate(${it.x}px, ${it.y}px)`;
    }
    requestAnimationFrame(tick);
  })();
}
