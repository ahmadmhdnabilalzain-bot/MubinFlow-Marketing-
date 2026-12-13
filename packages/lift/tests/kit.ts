// Synthetic markets with a known effect planted in chosen markets.
import { gaussian, rng } from "../src/rng";
import type { Panel } from "../src/types";

export interface Plant {
  days: number;
  markets: number;
  seed: number;
  /** Test starts at this day. */
  start: number;
  lift: number;
  treated: string[];
  /** Day-to-day noise as a share of the level. */
  noise?: number;
}

export function makePanel(p: Plant): Panel {
  const next = rng(p.seed);
  const dates = Array.from({ length: p.days }, (_, i) =>
    new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10));
  const common: number[] = [];
  let walk = 0;
  for (let i = 0; i < p.days; i++) {
    walk += 0.01 * gaussian(next);
    const week = 0.15 * Math.sin((i * 2 * Math.PI) / 7);
    common.push(Math.exp(0.002 * i + walk + week));
  }
  const markets: Record<string, number[]> = {};
  for (let m = 0; m < p.markets; m++) {
    const id = `M${m}`;
    const scale = 100 * (1 + m * 0.7);
    markets[id] = common.map((c, i) => {
      const eff = p.treated.includes(id) && i >= p.start ? 1 + p.lift : 1;
      const e = 1 + (p.noise ?? 0.03) * gaussian(next);
      return scale * c * eff * e;
    });
  }
  return { dates, markets };
}
