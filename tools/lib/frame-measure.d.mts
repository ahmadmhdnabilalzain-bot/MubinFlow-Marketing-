import type { RateClass } from './frame-rate.mjs';
export type RateVerdict = { ok: boolean; cls: RateClass; faults: string[];
  frames: number; writtenFps: number; peakFps: number; constant: boolean;
  movingSpans: number; slowestNewFps: number | null };
export function frames(file: string):
  Promise<{ times: number[]; changed: number[] }>;
export function measureRate(cls: RateClass, file: string):
  Promise<RateVerdict>;
export function assertFileRate(cls: RateClass, file: string):
  Promise<RateVerdict>;
