export declare const SONNET: "claude-sonnet-5-6";
export declare const OPUS: "claude-opus-5-6";
export declare const PAIR: readonly string[];
export declare const PIN_ENV: Readonly<Record<string, string>>;
export declare function pairRefusal(model: unknown): string | null;
export declare function pinned(model: unknown): string;
export declare function servedExact(model: unknown, served: string[]):
  string | undefined;
export declare function takenFrom(model: unknown, served: string[]): string;
export declare function answeredBy(body: Uint8Array): string | null;
export declare function pinnedBody(json: unknown): void;
