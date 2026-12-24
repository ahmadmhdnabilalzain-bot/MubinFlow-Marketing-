export declare const STRICT_STEPS: string[];
export declare const SETUP: string;
export declare function degradation(
  dense: { used: boolean; warning?: string } | undefined,
  rerank: { used: boolean; warning?: string } | undefined): string;
export declare function searchBlock(root: string,
  o?: Record<string, unknown>): string;
