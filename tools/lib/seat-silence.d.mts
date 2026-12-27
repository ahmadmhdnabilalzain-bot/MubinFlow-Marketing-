export declare const noAnswer: (message: string) => Error;
export declare const isSilence: (error: unknown) => boolean;
export declare const unstartable: (error: Error) => Error;
export declare const QUIET_MS: number;
export declare function useQuietLimit(ms?: number): void;
export declare function heardFrom<T>(q: AsyncIterable<T>,
  abort: AbortController): AsyncGenerator<T>;
