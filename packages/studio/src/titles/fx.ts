// Sparks, smoke and flares, drawn by code from a seed: the same order
// makes the same frames. Runs in the page (serialised as text).
export const FX_JS = `
function rnd(seed) { return function () {
  seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
function drawFx(ctx, D, t, side) {
  const W = D.w, H = D.h, r = rnd(side === 'back' ? 7 : 31);
  const unit = Math.min(W, H);
  ctx.clearRect(0, 0, W, H);
  // behind the title in full; in front faint, so the letters stay read
  const back = side === 'back';
  const puffs = back ? 9 : 3;
  for (let i = 0; i < puffs; i++) {
    const x = W * (0.2 + 0.6 * r()) + Math.sin(t * 0.7 + i) * unit * 0.04;
    const y = D.cy + unit * (r() - 0.5) * 0.3 - t * unit * 0.015;
    const rad = unit * (0.12 + 0.16 * r());
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, D.smoke + (back ? '1c' : '0c'));
    g.addColorStop(1, D.smoke + '00');
    ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  const share = 0.1 + 0.8 * (t / D.seconds);
  const fx = W * (back ? share : 1 - share);
  const reach = unit * (back ? 0.35 : 0.12);
  const flare = ctx.createRadialGradient(fx, D.cy, 0, fx, D.cy, reach);
  flare.addColorStop(0, D.accent + (back ? '55' : '2a'));
  flare.addColorStop(1, D.accent + '00');
  ctx.fillStyle = flare; ctx.fillRect(0, 0, W, H);
  const n = side === 'back' ? 90 : 36;
  for (let i = 0; i < n; i++) {
    const x0 = r() * W, y0 = D.cy + (r() - 0.4) * unit * 0.8;
    const vy = unit * (0.02 + 0.09 * r()), size = unit * 0.0012 * (1 + 2 * r());
    const x = x0 + Math.sin(t * (1 + r()) + i) * unit * 0.02;
    const a = 0.25 + 0.55 * Math.abs(Math.sin(t * (2 + 3 * r()) + i));
    ctx.globalAlpha = a; ctx.fillStyle = D.spark;
    ctx.beginPath(); ctx.arc(x, y0 - vy * t, size, 0, 6.2832); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
`;
