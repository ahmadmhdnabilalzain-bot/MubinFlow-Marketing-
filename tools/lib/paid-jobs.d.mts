export const UNKNOWN_HOLD_MS: number;
export type PaidRecord = { at: number; pid: number; kind?: string;
  id?: string; unknown?: boolean; [more: string]: any };
export type Claim = { rec: PaidRecord | null; held: boolean; busy: boolean;
  put(next: Record<string, unknown>): void; drop(): void; done(): void };
export function paidJobsDir(env?: Record<string, string | undefined>):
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
export function keptThenLetGo<T extends { files?: Uint8Array[];
  bytes?: Uint8Array; audio?: Uint8Array; id?: string;
  stored?: () => void }>(dir: string | undefined, got: T): T;
export function savePaid(record: string, files: Uint8Array[]): void;
export function savedPaid(record: string, n: number): Buffer[] | null;
export function letGo(records?: string[]): void;
export const PAID_KEEP_MS: number;
export function paidState(open: Claim, record: string): {
  job: any; lost: number; units?: string; held: boolean;
  kept: Buffer[] | null; intend(): void; sent(job: unknown): void;
  forget(): void;
  arrived(job: unknown, files: Uint8Array[],
    more?: Record<string, unknown>): void };
