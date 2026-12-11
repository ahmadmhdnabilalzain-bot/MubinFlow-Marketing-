// Shared shapes for the GPU particle field. A rung is one way to draw
// it; a runner is a started rung.
export type Rung = "webgpu" | "webgl2" | "poster";

export interface Frame {
  dt: number;       // seconds since the last frame, already clamped
  t: number;        // seconds since start
  aspect: number;   // canvas width over height
  dir: 1 | -1;      // flow direction: 1 left to right, -1 for Arabic
  px: number;       // pointer in field space, x
  py: number;       // pointer in field space, y
  on: boolean;      // pointer is over the field
  sizePx: number;   // particle diameter in device pixels
}

export interface Runner {
  rung: Rung;
  resize(w: number, h: number): void;
  // False when the GPU is still busy and the frame was skipped.
  frame(f: Frame, active: number): boolean;
  // The first n particles as x, y, vx, vy; used by tests and tuning.
  readback(n: number): Promise<Float32Array>;
  dispose(): void;
}

export type Start = (canvas: HTMLCanvasElement, count: number,
  aspect: number, onLost: (why: string) => void) => Promise<Runner>;

export interface LogEntry { at: number; step: string; detail: string }

export interface Disable { webgpu?: boolean; webgl?: boolean }
