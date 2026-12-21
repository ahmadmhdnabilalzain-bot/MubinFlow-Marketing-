import type { AdScript } from "../../packages/engine/src/marketing/ad-script";
export const CAFE: AdScript;
export const CLINIC: AdScript;
export const UGC: AdScript;
export const EXPLAINER: AdScript;
export const LAUNCH: AdScript;
export const GOOD: { CAFE: AdScript; CLINIC: AdScript; UGC: AdScript;
  EXPLAINER: AdScript; LAUNCH: AdScript };
/** One planted bad script for each rule: `[rule, script]`. */
export const BAD: [string, AdScript][];
export const BAD_SHAPES: [string, AdScript][];
