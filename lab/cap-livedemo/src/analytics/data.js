// Sample data only. Generated from a seeded PRNG so every visit and
// every screenshot shows the same numbers. Not real client figures.

export const DAYS = 90;
export const CHANNELS = [
  { id: 'ig', name: 'Instagram', color: 'var(--c1)', base: 1.0 },
  { id: 'tt', name: 'TikTok', color: 'var(--c2)', base: 1.35 },
  { id: 'li', name: 'LinkedIn', color: 'var(--c3)', base: 0.55 },
  { id: 'ga', name: 'Google Ads', color: 'var(--c4)', base: 0.8 },
];
export const METRICS = [
  { id: 'reach', label: 'Reach', unit: '', scale: 9000 },
  { id: 'clicks', label: 'Clicks', unit: '', scale: 420 },
  { id: 'leads', label: 'Leads', unit: '', scale: 28 },
];

function prng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeSeries(chIndex, mIndex) {
  const rnd = prng(1000 + chIndex * 37 + mIndex * 101);
  const { base } = CHANNELS[chIndex];
  const { scale } = METRICS[mIndex];
  const phase = rnd() * 6;
  return Array.from({ length: DAYS }, (_, d) => {
    const week = 1 + 0.22 * Math.sin((d / 7) * Math.PI * 2 + phase);
    const trend = 0.8 + (d / DAYS) * 0.5;
    const spike = rnd() > 0.93 ? 1.5 : 1;
    return Math.round(scale * base * week * trend * spike
      * (0.85 + rnd() * 0.3));
  });
}

/** SERIES[metricId][channelId] = number[DAYS], oldest first. */
export const SERIES = Object.fromEntries(METRICS.map((m, mi) => [
  m.id,
  Object.fromEntries(CHANNELS.map((c, ci) => [c.id, makeSeries(ci, mi)])),
]));

/** Day 0 is 90 days before this fixed sample end date. */
const END = Date.UTC(2026, 11, 13);
export function dayLabel(index) {
  const d = new Date(END - (DAYS - 1 - index) * 86400000);
  return d.toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', timeZone: 'UTC',
  });
}

export const fmt = (n) => Math.round(n).toLocaleString('en-GB');
