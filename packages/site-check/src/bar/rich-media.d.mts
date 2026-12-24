export type RichScan = { plan: string | null; loaded: string[];
  path?: string };
export type RichResult = { id: string; status: "PASS" | "FAIL" | "INFO";
  evidence: unknown };
export const KINDS: string[];
export function scanRich(): Promise<RichScan>;
export function richMediaResult(rich: RichScan,
  scan: { canvases: { gl: boolean }[] }, brand?: boolean): RichResult;
