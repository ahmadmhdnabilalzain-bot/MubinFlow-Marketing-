import type { AdScript } from "../../packages/engine/src/marketing/ad-script";
export const CAFE: AdScript;
export const CLINIC: AdScript;
export const PRODUCT: AdScript;
export const EXPLAINER: AdScript;
export const LAUNCH: AdScript;
export const GOOD: { CAFE: AdScript; CLINIC: AdScript; PRODUCT: AdScript;
  EXPLAINER: AdScript; LAUNCH: AdScript };
/** One planted bad script for each rule: `[rule, script]`. */
export const BAD: [string, AdScript][];
export const BAD_SHAPES: [string, AdScript][];
