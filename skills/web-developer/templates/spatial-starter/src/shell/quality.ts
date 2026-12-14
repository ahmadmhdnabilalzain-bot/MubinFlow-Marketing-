// Module 7 switch: a single quality level drives post, glass samples,
// fragment count and pixel ratio. PerformanceMonitor moves it at run
// time; ?quality=low|medium|high forces it (used by the shot tool).
import { createStore } from '../store';
import type { Quality } from '../types';

const ORDER: Quality[] = ['low', 'medium', 'high'];
const forced = new URLSearchParams(location.search).get('quality');
const start = ORDER.find((q) => q === forced) ?? 'high';

export const qualityStore = createStore<{ level: Quality; dpr: number }>({
  level: start,
  dpr: 1.5,
});

export const isQualityForced = ORDER.includes(forced as Quality);

export function stepQuality(direction: 1 | -1): void {
  if (isQualityForced) return;
  const i = ORDER.indexOf(qualityStore.get().level) + direction;
  const level = ORDER[Math.min(ORDER.length - 1, Math.max(0, i))];
  qualityStore.set({ level });
}

/** Pixel ratio is always clamped to [1, 2]. */
export function setDpr(value: number): void {
  qualityStore.set({ dpr: Math.min(2, Math.max(1, value)) });
}

/** Glass sample counts per level: the costliest knob in the scene. */
export const GLASS_SAMPLES: Record<Quality, number> = {
  low: 3,
  medium: 5,
  high: 8,
};
