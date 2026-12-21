// The lanyard rig's numbers and types, apart from the engine, so a
// page that shows the still badge never loads the physics engine.
export const STEP = 1 / 120;       // one solver step, seconds
export const GRAVITY = -9.81;
export const MAX_THROW = 9;        // fastest a released badge may go, m/s
export const MAX_SPIN = 6;         // fastest it may turn, rad/s

export interface RigOptions {
  length: number;                  // rope length, anchor to badge top
  links: number;                   // rope joints in the chain
  badgeHalf: { w: number; h: number };
  bounds?: number;                 // half width of the box, metres
}
export const DEFAULT_RIG: RigOptions = { length: 1.2, links: 6,
  badgeHalf: { w: 0.3, h: 0.42 } };

export interface Pose { x: number; y: number; roll: number; yaw: number }
export interface Rig {
  readonly opts: RigOptions;
  readonly dragging: boolean;
  step: () => void;
  stepFor: (seconds: number) => void;
  grab: (x: number, y: number) => void;
  drag: (x: number, y: number) => void;
  release: () => void;
  throwAt: (vx: number, vy: number) => void;
  nudge: (dx: number) => void;
  pose: () => Pose;
  /** Points from the anchor down to the badge's attach point. */
  ropePoints: () => { x: number; y: number }[];
  /** Sum of the link distances: what the rope really measures. */
  ropeLength: () => number;
  speed: () => number;      // how fast the badge moves, m/s
  settled: () => boolean;
  dispose: () => void;
}
