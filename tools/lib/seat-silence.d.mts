export declare const chatNoTry: (e: unknown) => boolean;
export declare const noAnswer: (message: string) => Error;
export declare const accountFault: (message: string) => Error;
export declare function faultOf(message: string,
  seen: { status?: number | null; type?: string }): Error;
export declare const isSilence: (error: unknown) => boolean;
/** A silence, a hold or a refused key: none is a try on the work. */
export declare const noTry: (error: unknown) => boolean;
export declare const unlessSilent: <T>(value: T) => (error: unknown) => T;
export declare const QUIET_MS: number;
export declare function useQuietLimit(ms?: number): void;
export declare const quietMs: () => number;
export declare function heardFrom<T>(q: AsyncIterable<T>,
  abort: AbortController): AsyncGenerator<T>;
export declare function endFault(end: { silent?: boolean | undefined;
  account?: boolean | undefined; error?: string | undefined }): Error | null;
