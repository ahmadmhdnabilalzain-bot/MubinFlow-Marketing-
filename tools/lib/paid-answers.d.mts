type Got = Record<string, any>;
export function answered<T extends Got>(request: unknown,
  pay: () => Promise<T>, right: (got: T) => boolean,
  o?: { unread?: boolean }): Promise<{ got: T; accept(): void; reject(): void;
    returned(): void }>;
export function accepts(reading: (answer: any) => unknown,
  answer: unknown): Promise<boolean>;
export function command<T>(fn: () => T | Promise<T>): Promise<T>;
export function doorIn(): void;
export function hasFile(got: Record<string, any>): boolean;
export function hasSound(got: Record<string, any>): boolean;
export function answeredMedia<T extends Got>(request: unknown,
  pay: () => Promise<T>, reading: (got: T) => unknown): Promise<T>;
