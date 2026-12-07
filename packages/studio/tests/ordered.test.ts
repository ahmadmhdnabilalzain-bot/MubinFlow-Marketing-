import { describe, expect, it } from 'vitest';
import { orderedPool } from '../src/ordered';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

describe('orderedPool', () => {
  it('hands items on in index order whatever order they finish', async () => {
    const seen: number[] = [];
    await orderedPool(40, async (i) => {
      await sleep((40 - i) % 7);
      return i * 2;
    }, async (v, i) => { expect(v).toBe(i * 2); seen.push(i); },
    { workers: 4 });
    expect(seen).toEqual(Array.from({ length: 40 }, (_, i) => i));
  });

  it('never runs further ahead of the sink than the window', async () => {
    let produced = 0;
    let written = 0;
    let worst = 0;
    await orderedPool(30, async () => {
      produced++;
      worst = Math.max(worst, produced - written);
      await sleep(1);
    }, async () => { await sleep(3); written++; },
    { workers: 3, window: 5 });
    expect(worst).toBeLessThanOrEqual(5 + 1);
  });

  it('uses every worker lane', async () => {
    const lanes = new Set<number>();
    await orderedPool(20, async (_i, w) => { lanes.add(w); await sleep(2); },
      async () => undefined, { workers: 4 });
    expect(lanes.size).toBe(4);
  });

  it('rejects on a failed item and stops handing on', async () => {
    const seen: number[] = [];
    await expect(orderedPool(20, async (i) => {
      if (i === 7) throw new Error('boom');
      return i;
    }, async (_v, i) => { seen.push(i); }, { workers: 3 }))
      .rejects.toThrow('boom');
    expect(Math.max(...seen)).toBeLessThan(7);
  });
});
