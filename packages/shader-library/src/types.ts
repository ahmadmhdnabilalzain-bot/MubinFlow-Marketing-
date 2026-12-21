// The shapes of the library: a shader definition, and the settings
// schema the editor reads. The control shape is the one that
// packages/site-editor derives (colour, range, toggle, select, text),
// so the editor can show these shaders with no new code.
export type MarketingShaderFamily = "sky" | "aurora" | "water"
  | "fabric" | "vortex" | "light" | "pattern" | "solid" | "particles"
  | "lines" | "ripples" | "waves";

/** A shader's own slider: read in GLSL as `u_x`. */
export type MarketingShaderExtra = { key: string; label: string;
  min: number; max: number; step: number; default: number };

export type MarketingShaderDef = {
  id: string;
  name: string;
  family: MarketingShaderFamily;
  /** One line: what the picture is. */
  about: string;
  /** Five hex colours, dark to light, in the MubinFlow palette. */
  colours: readonly string[];
  extra: MarketingShaderExtra;
  /** GLSL: `vec3 shade(vec2 p)`; see glsl.ts for what it can read. */
  body: string;
  /** Second, in the 12 s loop, that the still picture is taken at. */
  stillAt: number;
};

export type MarketingShaderControl =
  | { kind: "colour"; key: string; default: string; exported: true }
  | { kind: "range"; key: string; min: number; max: number;
      step: number; default: number; exported: boolean }
  | { kind: "toggle"; key: string; default: boolean; exported: boolean };

export type MarketingShaderSchema = {
  id: string;
  controls: MarketingShaderControl[];
};
export type MarketingShaderValue = string | number | boolean;
export type MarketingShaderSettings = Record<string, MarketingShaderValue>;
