export const LOOK_AGAIN: number[];
export const ROW_FROM: number;
export function holdRow(matter: string, why: string): void;
export function releasePaid(matter: string, dir?: string): void;
export type PaidAnswer = { state: 'done' | 'working' | 'unknown' | 'failed'
  | 'lost' | 'busy' | 'unsent' | 'refused'; files?: Uint8Array[];
  lengths?: (string | undefined)[]; units?: string; why?: string;
  no?: any; job?: any; after?: number; record?: string };
export function paidCall(x: { jobs: string | undefined; key: string;
  kind: 'picture' | 'film' | 'sound' | 'mesh' | 'json';
  send(): Promise<any>; look(job: any): Promise<any> }): Promise<PaidAnswer>;
export function letGo(records?: string[]): void;
