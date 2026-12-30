// The type wall: marquee rows in two layers, the top one a pointer lens.
const PHRASES = ['We move type', 'Slow down', 'Scroll fast',
  'Open late', 'Made by hand', 'Read it twice'];

const half = (t) => `<span>${t}</span><b>✱</b>`.repeat(5);

/** Build both layers; return a per-frame function that moves the lens. */
export function typeWall(wall, reducedMotion) {
  for (const layer of wall.querySelectorAll('.layer')) {
    layer.innerHTML = PHRASES.map((t, i) => `
      <div class="row" data-dir="${i % 2 ? -1 : 1}"
        data-speed="${55 + i * 9}">
        <div class="track">${half(t)}${half(t)}</div>
      </div>`).join('');
  }
  const inv = wall.querySelector('.inv');
  const lens = { x: 0.5, y: 0.5, live: false };
  addEventListener('pointermove', (e) => {
    const r = wall.getBoundingClientRect();
    lens.x = (e.clientX - r.left) / r.width;
    lens.y = (e.clientY - r.top) / r.height;
    lens.live = true;
  });
  return (t) => {
    const x = lens.live ? lens.x : 0.5 + 0.32 * Math.sin(t * 0.6);
    const y = lens.live ? lens.y : 0.5 + 0.28 * Math.sin(t * 0.9);
    const rad = Math.min(innerWidth, innerHeight) * 0.3;
    inv.style.setProperty('--cx', `${(x * 100).toFixed(2)}%`);
    inv.style.setProperty('--cy', `${(y * 100).toFixed(2)}%`);
    inv.style.setProperty('--r', `${reducedMotion ? rad * 0.8 : rad}px`);
  };
}
