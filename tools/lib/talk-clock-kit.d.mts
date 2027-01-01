import type { MarketingTalk } from "@payroll/engine/marketing";

export type Role = "asker" | "maker" | "ruler";
export type Seen = { who: Role; at: number; did: string; failed: boolean };
export type World = {
  habit: Record<Role, string | string[]>;
  seen: { at: number; calls: Seen[]; dead: boolean };
  call: (who: Role) => { words: string; yes: boolean };
};
export type Road = {
  talk: () => Promise<MarketingTalk>;
  tick: (min: number) => Promise<void>;
};
export type Owed = { min: number; who: Role[] }[];

export const T0: number, DAYS: number, TICK: number, END: number;
export const LATEST: number;
export const ROLES: Role[];
export function iso(min: number): string;
export function dice(seed: number): (n: number) => number;
export function world(seed: number,
  fixed?: Partial<Record<Role, string | string[]>>, crash?: boolean,
  each?: boolean): World;
export function mortal<S extends object>(store: S, w: World): S;
export function talkScript(w: World, ids: { client: string; talk: string;
  asker: string; maker: string }, other: (t: any) => any): (t: any) => any;
export function owing(t: MarketingTalk): Role[];
export function soon(calls: Seen[], label: string): void;
export function check(w: World, owed: Owed, bad: string[],
  cuts?: number[]): void;
export function drive(w: World, road: Road, until?: number):
  Promise<{ owed: Owed; bad: string[] }>;
export function runs(from: number, to: number,
  one: (seed: number) => Promise<string[]>): Promise<string>;
