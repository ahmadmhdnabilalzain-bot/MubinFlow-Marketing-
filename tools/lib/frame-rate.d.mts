export type RateClass = 'animation' | 'cinematic' | 'film';
export const INSTAGRAM: Readonly<{ readOn: string; staleDays: number;
  source: string; fps: { min: number; max: number }; maxWidth: number;
  mbps: number; audioKbps: number;
  reel: { minSeconds: number; maxSeconds: number; maxBytes: number };
  story: { minSeconds: number; maxSeconds: number; maxBytes: number };
  ad: { width: number; height: number; maxBytes: number } }>;
export const CLASSES: Readonly<Record<RateClass, { min: number;
  max: number; deliver: number; interface?: number }>>;
export const MAKER_FPS: Readonly<{ min: number; max: number;
  deliver: number }>;
export function classOf(name: string): { min: number; max: number;
  deliver: number; interface?: number };
export function defaultFps(cls: RateClass, kind?: 'interface'): number;
export function rateFault(cls: RateClass, fps: number): string;
export function assertRate(cls: RateClass, fps: number): number;
export function limitsAge(now?: string): string;
export function classed<C extends { o: { check?: any } }>(ctx: C,
  rateClass: RateClass | undefined,
  holds?: Record<string, { from: number; to: number }[]>): C;
