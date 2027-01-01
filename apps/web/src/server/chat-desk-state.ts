// What the chat desk keeps of one talk (LEDGER 5bz), and the small
// pure rules over it. The talk record is never deleted.
import type { ServiceRecords } from "@payroll/marketing-worker-service";
import { dueAfter } from "../../../../tools/lib/talk-due.mjs";

export const DESK = "chat-talk";
/** A wait this long gets a word from the agent; never past 3 minutes. */
export const WORD_AFTER_MS = 150_000;
/** A turn longer than this names what is being done. */
export const STEP_AFTER_MS = 10_000;
export const LEASE_MS = 60_000;
/** Waits of the first tries of a failed turn. */
const RETRY_MS = [5_000, 30_000];
/** The try after those that fails too puts its message aside: the team
 * is told once, the others go on, and it has its own clock. */
export const PARK_AFTER = RETRY_MS.length + 1;

export type Step = "studying" | "reading-site" | "reading-files"
  | "researching" | "checking-brief";
export type LineCode = "still-here" | "still-working" | "failed"
  | "refused" | "secret";

export type Msg = { id: string; at: number; text: string;
  kind: "reply" | "start" | "upload";
  state: "waiting" | "taken" | "done" | "aside";
  /** Turns the record held when this message was first taken. */
  base?: number | undefined;
  /** An aside whose turn has been answered: the record places it. */
  settled?: boolean; order?: string; secret?: boolean;
  /** Its turn was refused: an earlier line is not its answer. */
  unanswered?: boolean;
  /** The client was shown that it is in, while we could not answer. */
  signed?: boolean;
  /** Turns for it that failed. */
  tries?: number;
  /** Put aside after too many: since when, and when it is next tried. */
  parked?: { since: number; due: number } | undefined;
  /** Who wrote it, for the order chats' own gates. */
  by?: string;
  files?: { name: string; ref: string }[] | undefined };
export type Line = { id: string; at: number; code: LineCode;
  step?: Step;
  /** The service's own plain line, when it refused for good. */
  said?: string;
  /** The refusal's own code. */
  cause?: string };
export type Talk = { client: string; service: string; said: Msg[];
  lines: Line[]; version: number; fails: number; nextTry: number;
  /** When the team was told: the shared clock counts from here. */
  since?: number | undefined;
  /** A silent or refusing seat: the shared quiet clock, no try. */
  quiet?: { since: number; next: number } | undefined;
  lease: { owner: string; until: number } | null;
  run: { since: number; step: Step;
    /** The turn's last sign of life. */
    beat?: number;
    /** Times it was started again for news. */
    restarts?: number } | null;
  /** Lines written before the last answer: their news is old. */
  cleared?: number | undefined };
/** A turn with no sign of life this long is stopped. */
export const HUNG_MS = 180_000;
/** News restarts a running turn at most this often; then it waits. */
export const MAX_RESTARTS = 3;

export const talkKey = (client: string, service: string) =>
  `${client}/${service}`;
export const fresh = (client: string, service: string): Talk => ({
  client, service, said: [], lines: [], version: 0, fails: 0,
  nextTry: 0, lease: null, run: null });
export const pending = (t: Talk) =>
  t.said.filter((m) => m.state === "waiting" || m.state === "taken");

/** When a turn that has failed `fails` times is tried next: after the
 * short waits, on the clock every held talk keeps (10 min, 1 h, 6 h,
 * then every 6 h from the telling). Missed times are not made up;
 * there is no last try. */
export function nextTryAt(fails: number, since: number, now: number) {
  if (fails <= RETRY_MS.length) return now + RETRY_MS[fails - 1]!;
  let n = 0;
  while (since + dueAfter(n) * 60_000 <= now) n += 1;
  return since + dueAfter(n) * 60_000;
}

export function addLine(t: Talk, at: number, code: LineCode,
  step?: Step, said?: string, cause?: string): Talk {
  const line = { id: `l${t.lines.length + 1}`, at, code,
    ...(step ? { step } : {}), ...(said ? { said } : {}),
    ...(cause ? { cause } : {}) };
  return { ...t, lines: [...t.lines, line] };
}

/** Changes a talk as one step; `fn` returning undefined leaves it. */
export async function edit(records: ServiceRecords, client: string,
  service: string, fn: (t: Talk) => Talk | undefined): Promise<Talk> {
  if (!records.change) throw new Error("the records cannot change a talk");
  const out = await records.change<Talk>(DESK, talkKey(client, service),
    (held) => {
      const next = fn(held ?? fresh(client, service));
      return next && { ...next, version: next.version + 1 };
    });
  return out ?? fresh(client, service);
}

type Said = { from: string; text: string; at?: string | undefined;
  ids?: readonly string[] | undefined };

/** Where the record holds the message: a client turn carries its id. A
 * turn from before ids counts only with its whole text and the same
 * time. -1: not held. */
export function placeOf(key: string, m: Msg, turns: Said[]) {
  const id = `${key}/${m.id}`;
  return turns.findIndex((x) => x.from === "client" && (x.ids
    ? x.ids.includes(id)
    : x.text === m.text && Date.parse(x.at ?? "") === m.at));
}

/** "Our fault" stands on one line, and only while words put aside have
 * no reply of ours after them on the record. */
export function failedShown(t: Talk, turns: Said[]): string | undefined {
  const key = talkKey(t.client, t.service);
  const owed = pending(t).some((m) => {
    const at = m.parked ? placeOf(key, m, turns) : -1;
    return m.parked !== undefined
      && (at < 0 || !turns.slice(at).some((x) => x.from === "agent"));
  });
  return owed ? t.lines.filter((l) => l.code === "failed").at(-1)?.id
    : undefined;
}
