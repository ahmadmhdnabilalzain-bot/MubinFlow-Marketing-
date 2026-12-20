// The shape of an extra shader. It is the library's shape with five new
// families, so the library's schema, renderer and editor controls read
// it unchanged (the library's own family list is closed; this package
// does not touch it).
import type { MarketingShaderDef } from
  "@payroll/marketing-shader-library";

export type ExtraShaderFamily = "metaballs" | "colour-panels"
  | "dot-orbit" | "pulsing-border" | "gem-smoke";

export type ExtraShaderDef = Omit<MarketingShaderDef, "family"> & {
  family: ExtraShaderFamily;
};
