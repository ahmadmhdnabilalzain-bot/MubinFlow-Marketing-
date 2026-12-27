export const UNKNOWN_HOLD_MS: number;
export type PaidRecord = { at: number; pid: number; kind?: string;
  id?: string; unknown?: boolean; [more: string]: any };
export type Claim = { rec: PaidRecord | null; held: boolean; busy: boolean;
  put(next: Record<string, unknown>): void; drop(): void; done(): void };
export function paidJobsDir(env?: Record<string, string | undefined>):
  string;
export function paidDirFor(orderDir?: string | null, other?: string):
  string;
export function openAtSlot(slot: string, take: string,
  orderDir?: string | null):
  { key: string; home?: { dir: string; job: string } } | null;
export function askedAt(place: string, orderDir?: string | null):
  boolean;
export function jobsRootDir(env?: Record<string, string | undefined>):
  string;
export function jobKey(...parts: unknown[]): string;
export function alive(pid: number): boolean;
export function saveWhole(file: string, data: string | Uint8Array): void;
export function claim(dir: string | undefined, key: string): Claim;
export function heldUnknown(rec: PaidRecord | null, now?: number): boolean;
export function unknownWords(dir: string, key: string): string;
export function openJobs(dir: string | undefined, kind: string):
  (PaidRecord & { key: string })[];
export function wholePng(buf: Uint8Array | null): boolean;
export function keptFrame(dir: string | undefined, key: string):
  { png: Buffer; meta: any } | null;
export function keepFrame(dir: string | undefined, key: string,
  png: Uint8Array, meta: unknown): void;
export function mayHaveBeenTaken(e: unknown): boolean;
export const BEAT_MS: number;
export function inProgress(what: string): string;
export function scope(client?: string): string[];
export function savePaid(record: string, files: Uint8Array[]): void;
export function savedPaid(record: string, n: number): Buffer[] | null;
export function letGo(records?: string[]): void;
export const PAID_KEEP_MS: number;
export function alone<T>(file: string, fn: () => Promise<T>,
  every?: number): Promise<T>;
