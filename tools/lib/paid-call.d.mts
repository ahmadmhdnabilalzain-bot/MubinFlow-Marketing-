export const MOST_FAILED: number;
export const ROW_FROM: number;
export function holdRow(matter: string, why: string,
  at?: { dir: string; job: string; service?: string } | null): void;
export function releasePaid(matter: string, dir?: string,
  answer?: string): boolean;
export type PaidAnswer = { state: 'done' | 'working' | 'unknown' | 'failed'
  | 'lost' | 'busy' | 'unsent' | 'refused'; files?: Uint8Array[];
  lengths?: (string | undefined)[]; units?: string; why?: string;
  no?: any; job?: any; after?: number; record?: string };
export function paidCall(x: { jobs: string | undefined; key: string;
  kind: 'picture' | 'film' | 'sound' | 'mesh' | 'json';
  piece?: string | undefined; limit?: number; asked?: string;
  placed?: boolean;
  how?: Record<string, unknown>; now?: () => number; due?: boolean;
  send(): Promise<any>; look(job: any): Promise<any> }): Promise<PaidAnswer>;
export function letGo(records?: string[]): void;
