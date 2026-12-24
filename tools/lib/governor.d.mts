export function nextFrame(callback: (now: number) => void,
  win?: unknown): number;
export function stopFrame(handle: number): void;
export function share(): number;
export function ratio(max?: number): number;
export function onStep(fn: (share: number) => void): () => void;
export function reset(): void;
