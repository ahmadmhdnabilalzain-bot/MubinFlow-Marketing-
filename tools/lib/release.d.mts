export type ReleaseFacts = { approved?: boolean; paid?: boolean;
  own?: boolean };
export type Copy = { bytes: Uint8Array; type: string };
export function mayGoClean(facts?: ReleaseFacts): boolean;
export function markedCopy(bytes: Uint8Array,
  file: { type: string; id: string }): Promise<Copy | null>;
export function release(file: Copy & { id: string },
  facts: ReleaseFacts): Promise<Copy | null>;
export function clientSignedOff(order: { records?: unknown[] },
  artifact: string): boolean;
