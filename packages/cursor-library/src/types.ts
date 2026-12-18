// The shapes of the library: a cursor definition, the frame it is given
// each tick and the settings schema the editor reads. The control shape
// is the one packages/site-editor derives (colour, range, toggle), so
// the editor can show these cursors with no new code.
export type MarketingCursorKind = "pointer" | "trail" | "physics"
  | "field" | "lens" | "text";

export type MarketingRect = { x: number; y: number; w: number; h: number };
export type MarketingPoint = { x: number; y: number };

/** What a cursor is told each tick; positions are in stage pixels. */
export type MarketingFrame = {
  t: number; dt: number; w: number; h: number;
  x: number; y: number; vx: number; vy: number; speed: number;
  /** The pointer is over the stage. */
  inside: boolean; down: boolean;
  /** Seconds the press has been held; 0 when up. */
  held: number;
  /** Presses since the last tick. */
  clicks: MarketingPoint[];
  /** The link or button under the pointer, if any. */
  hover: MarketingRect | null;
};

/** A cursor's own slider: read as `s.<key>` in its settings. */
export type MarketingCursorExtra = { key: string; label: string;
  min: number; max: number; step: number; default: number };

/** A cursor's own on/off switch. */
export type MarketingCursorSwitch = { key: string; label: string;
  default: boolean };
/** A cursor's own text setting, kept to `max` characters. */
export type MarketingCursorText = { key: string; label: string;
  default: string; max: number };

export type MarketingCursorValue = string | number | boolean;
export type MarketingCursorSettings = Record<string, MarketingCursorValue>;

export type MarketingCursorMake = {
  s: MarketingCursorSettings; w: number; h: number; seed: number;
  /** The stage element, for the few cursors that move page elements. */
  stage?: HTMLElement;
};

export type MarketingCursorInstance = {
  step?: (f: MarketingFrame) => void;
  draw: (g: CanvasRenderingContext2D, f: MarketingFrame) => void;
  /** False once nothing moves any more; the loop may sleep. */
  alive?: () => boolean;
  /** The cursor replaces the native pointer (hide it while it shows). */
  replaces?: boolean;
  /** Undo anything done to page elements. */
  dispose?: () => void;
};

export type MarketingCursorDef = {
  id: string;
  name: string;
  kind: MarketingCursorKind;
  /** One line: what the cursor does. */
  about: string;
  /** Three colours: main, accent, detail, in the MubinFlow palette. */
  colours: readonly [string, string, string];
  /** Own sliders. */
  extras: readonly MarketingCursorExtra[];
  switches?: readonly MarketingCursorSwitch[];
  texts?: readonly MarketingCursorText[];
  /** Pointer art: where the hotspot is, in art pixels (pointers). */
  hotspot?: readonly [number, number];
  create: (m: MarketingCursorMake) => MarketingCursorInstance;
};

export type MarketingCursorControl =
  | { kind: "colour"; key: string; default: string; exported: true }
  | { kind: "range"; key: string; min: number; max: number;
      step: number; default: number; exported: boolean }
  | { kind: "toggle"; key: string; default: boolean; exported: boolean }
  | { kind: "text"; key: string; max: number; default: string;
      exported: true };

export type MarketingCursorSchema = {
  id: string;
  controls: MarketingCursorControl[];
};
