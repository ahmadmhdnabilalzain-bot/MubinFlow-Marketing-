// Low-discrepancy sample positions (the R sequences), shifted at random
// for every frame from the shot seed: smooth noise, same result twice.
const PHI = (() => {
  let x = 2;
  for (let i = 0; i < 20; i++) x = Math.pow(1 + x, 1 / 8);
  return x;
})();
const ALPHA = Array.from({ length: 7 }, (_, d) => 1 / Math.pow(PHI, d + 1));

export function sampler(shift) {
  return (s) => ALPHA.map((a, d) => (shift[d] + (s + 1) * a) % 1);
}

export function disc(u, v) {
  const a = 2 * u - 1, b = 2 * v - 1;
  if (a === 0 && b === 0) return [0, 0];
  const [r, t] = Math.abs(a) > Math.abs(b)
    ? [a, (Math.PI / 4) * (b / a)] : [b, Math.PI / 2 - (Math.PI / 4) * (a / b)];
  return [r * Math.cos(t), r * Math.sin(t)];
}
