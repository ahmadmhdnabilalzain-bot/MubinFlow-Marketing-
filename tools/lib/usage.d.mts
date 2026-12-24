// Types of the usage gateway (tools/lib/usage.mjs) for the packages.
export class UsageRefusal extends Error {}
export type UsageCaller = {
  /** What the call makes or judges, for its guides (4zn). */
  actions?: readonly string[] | undefined;
  job?: string | undefined; step?: string | undefined;
  role?: string | undefined; root?: string | undefined;
  dir?: string | undefined; order?: string | undefined;
  /** The service(s) of the call: the door refuses a call with none
   * (LEDGER 4tz). */
  service?: string | readonly string[] | undefined;
  services?: readonly string[] | undefined;
  /** Words of the task, for the pool's passages; the step kind. */
  query?: string | undefined; stepKind?: string | undefined;
  /** The kind of step (the loop's record). */
  kind?: string | undefined;
  /** The call makes the brief, so it may go without one (4su). */
  preBrief?: boolean | undefined;
  /** The guideline files the plan lists answers for (4tn, 4tp). */
  checklist?: string[] | undefined;
  premake?: unknown;
  /** The order's money rule: a cap, or the owner's written no-cap. */
  spend?: unknown;
  /** A render's plan: the id of the pool-carrying call that wrote its
   * prompt (LEDGER 4tz). */
  planId?: string | undefined;
};
export type UsageLine = {
  at: string; job: string; order: string | null; kind: string;
  step: string; role: string;
  provider: string; model: string; units: Record<string, number>;
  priceTable: string; priceRows: string[]; costUsd: number | "unknown";
  estimateUsd: number; basis: string;
  outcome: "ok" | "error" | "timeout" | "unknown";
  status: number | null; requestId: string;
  /** What the door's pool carried: services and rules segments. */
  pool?: { services: string[]; segments: { id: string; sha: string }[] };
};
export const USAGE_FILE: string;
export const CAP_FILE: string;
export function lastRefusal(): string | null;
/** What the gateway would answer a paid call that costs `nextUsd`, with
 * nothing sent: the refusal in words, or null. */
export function capRefusal(ctx: UsageCaller, provider: string,
  nextUsd?: number): string | null;
/** The caller of the paid call that is running. */
export function usageContext(): UsageCaller;
export function withUsage<T>(c: UsageCaller, fn: () => T): T;
export function serviceOfJob(root: string | undefined, job: string):
  string | string[] | undefined;
export function jobDir(root: string, job: string): string | null;
export function nowUae(d?: Date): string;
export function readUsage(dir: string): UsageLine[];
export function recordCap(dir: string): number | null;
export function readCap(dir: string): number | null;
/** Why the gateway would refuse a call of up to `nextUsd`, or null. */
export function capRefusal(ctx: UsageCaller, provider: string,
  nextUsd?: number): string | null;
export const ORDER_FILE: string;
export function readOrderId(dir: string): string | null;
export function writeOrderId(dir: string, orderId: string): void;
export function writeCap(dir: string, capUsd: number): void;
export function spentUsd(lines: UsageLine[]): number;
export function mayBeCharged(l: UsageLine): boolean;
export function gatedFetch(url: string | URL | Request,
  init?: RequestInit): Promise<Response>;
export function gatedHttp(r: {
  url: string; method: string; headers?: Record<string, string>;
  body?: string | undefined; bytes?: Uint8Array | undefined;
}): Promise<{ status: number; headers: Record<string, string>;
  body: Uint8Array }>;
/** One metered call of a command-line model (LEDGER 4mm, 4ui): the line
 * is added whether the call worked or not, with `estimateUsd` as its
 * expected cost beside the actual one (no cap refuses a Claude call; one
 * over its expectation is flagged). `expectTokensIn` is the step's norm
 * for the input, for the flag's reason. `run` returns the cost it
 * reports. */
export function gatedCommand<T extends { costUsd: number; units?: object;
  requestId?: string }>(spec: { provider: string; model: string;
  estimateUsd: number | ((k: DoorKnowledge) => number);
  expectTokensIn?: number | ((k: DoorKnowledge) => number);
  query?: string | undefined; stepKind?: string | undefined;
  plan?: unknown; actions?: readonly string[] | undefined;
  /** The texts the call sends, and its pictures (cost-before.mjs). */
  input?: (k: DoorKnowledge) => string[]; pictures?: number;
  /** A call of someone outside the agency (outsider-door.mjs). */
  outsider?: { system: string } | undefined },
run: (knowledge: DoorKnowledge) => Promise<T>): Promise<T>;

/** What the knowledge door hands a call (LEDGER 4sk): the text to put
 * into its system prompt, and the record of what it carries. */
export type DoorKnowledge = { agent: string; text: string;
  prefix: string; tail: string;
  /** This call's passages, to go in front of its message, not in the
   * system text (the system must stay byte-identical for the cache). */
  passageBlock: string;
  packs: { id: string; sha256: string }[];
  rules: { version: string; modules: { id: string; sha256: string }[] } };
export function proxyProblem(provider: string, env?: Record<string, string | undefined>, f?: unknown): string | null;
export function bookEnd(requestId: string, end: { ok: boolean;
  costUsd?: number; reason?: string }): boolean;

/** The door's own kind for the search reader: its own prompts in, a
 * short list out. */
export function gatedReader(spec: { model: string; system: string;
  prompt: string }, send: (system: string, prompt: string) =>
  Promise<{ text: string; costUsd: number; units?: Record<string, number> }>):
  Promise<string>;
export function spendNote(ctx: Record<string, unknown>, provider: string,
  nextUsd?: number): string | null;
export function readFlags(dir: string): { at: string; job: string;
  step: string; why: string }[];
