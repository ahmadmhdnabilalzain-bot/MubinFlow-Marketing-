import type { Range, Ease } from "./ease";

/** What the visitor's device and setting say. Shared, read live. */
export interface Env {
  reducedMotion: boolean;
  touch: boolean;
  width: number;
  height: number;
}

export type PointerKind = "mouse" | "pen" | "touch";

export interface Binding {
  /** Advance by `dt` ms; true while it still has motion to play. */
  tick(dt: number): boolean;
  /** The environment changed: apply the rules again. */
  refresh(): void;
}

export interface AppearSpec {
  kind: "appear";
  params: Range[];
  duration: number;
  delay?: number;
  /** Share of the element in view that counts as appearing. */
  threshold?: number;
  /** Stay shown after leaving view (default true). */
  once?: boolean;
}

export interface ScrollInViewSpec {
  kind: "scrollInView";
  params: Range[];
  /** Viewport share where the element's top starts (default 1). */
  start?: number;
  /** Viewport share where its bottom finishes (default 0). */
  end?: number;
}

export interface WhileScrollingSpec {
  kind: "whileScrolling";
  params: Range[];
  /** Scroll speed, px a second, that counts as full (default 2000). */
  fullSpeed?: number;
  /** Time to settle back to rest, ms (default 300). */
  settleMs?: number;
}

export interface HoverSpec {
  kind: "hover";
  params: Range[];
  duration: number;
  /** Touch has no hover: a tap toggles it, or it is ignored. */
  touch?: "tap" | "ignore";
}

export interface AxisRange {
  param: string;
  axis: "x" | "y";
  from: number;
  to: number;
  ease?: Ease;
}

export interface MouseMoveSpec {
  kind: "mouseMove";
  params: AxisRange[];
  smoothMs?: number;
  touch?: "ignore" | "track";
}

export interface Stage {
  name: string;
  at: number;
  duration?: number;
  params: Record<string, number>;
  ease?: Ease;
}

export interface StagesSpec {
  kind: "stages";
  start: Record<string, number>;
  stages: Stage[];
  /** Repeat every `loopMs` ms; without it the timeline plays once. */
  loopMs?: number;
  autoplay?: boolean;
  onStage?: (name: string) => void;
}

export interface BreakpointRule {
  name: string;
  minWidth: number;
  params: Record<string, number>;
}

export interface BreakpointsSpec {
  kind: "breakpoints";
  base: Record<string, number>;
  rules: BreakpointRule[];
}

export interface ScrubSpec {
  kind: "scrub";
  frames: number;
  /** position: pointer place picks the frame; trail: travel advances. */
  mode?: "position" | "trail";
  axis?: "x" | "y";
  smoothMs?: number;
  /** Trail: frames added by one full sweep (default `frames`). */
  sweepFrames?: number;
  poster?: number;
  /** Also write progress 0..1 to this parameter. */
  param?: string;
  touch?: "ignore" | "drag";
  onFrame?: (index: number) => void;
}

export type EventSpec = AppearSpec | ScrollInViewSpec | WhileScrollingSpec
  | HoverSpec | MouseMoveSpec | StagesSpec | BreakpointsSpec | ScrubSpec;
