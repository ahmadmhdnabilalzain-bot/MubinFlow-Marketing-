export declare const NB3_TOKENS: Record<string, number>;
export declare const TEXT_ALLOWANCE: number;
export declare const PICTURE_IN: number;
export declare function picturesIn(b: Record<string, unknown>): number;
export declare function nb3Tokens(endpoint: string,
  body: Record<string, unknown>, pictures?: number):
  { size: unknown; out: number; text: number; input: number } | null;
