// The orders of a scenario: social clients paying within one hour
// (package 1 or 2 by the split), and website and logo orders behind.
const H = 3_600_000;

/** A small seeded generator, so a scenario can be run again exactly. */
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** `n` social clients in the hour from `t0`; `split` is the share on
 * package 1; `background` website and logo orders arrive in it too. */
export function scenarioOrders(n, { t0 = 0, split = 0.6, seed = 7,
  websites = 4, logos = 6 } = {}) {
  const r = seeded(seed + n), out = [];
  for (let i = 0; i < n; i++) {
    out.push({ id: `s${i}`, client: `s${i}`, kind: "social",
      pkg: r() < split ? 1 : 2, paidAtMs: t0 + Math.floor(r() * H) });
  }
  for (let i = 0; i < websites; i++) out.push({ id: `w${i}`,
    client: `w${i}`, kind: "website", paidAtMs: t0 + Math.floor(r() * H) });
  for (let i = 0; i < logos; i++) out.push({ id: `l${i}`, client: `l${i}`,
    kind: "logo", paidAtMs: t0 + Math.floor(r() * H) });
  return out.sort((a, b) => a.paidAtMs - b.paidAtMs);
}

/** Hours from payment to the last step, for the social clients. */
export function monthHours(sim, orders) {
  const h = orders.filter((o) => o.kind === "social").map((o) =>
    (sim.finish.get(o.id) - o.paidAtMs) / H).sort((a, b) => a - b);
  const at = (p) => h[Math.min(h.length - 1, Math.floor(p * h.length))];
  return { n: h.length, min: h[0], p50: at(0.5), p95: at(0.95),
    max: h[h.length - 1] };
}
