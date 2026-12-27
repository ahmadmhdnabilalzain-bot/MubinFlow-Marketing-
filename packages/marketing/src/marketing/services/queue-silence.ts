// Silence on a held piece, in the product's own services: what the
// client's screen says about it, the stamp of when it was shown, and
// the release by the rule. The engine judges (`marketingSilenceOnAction`);
// this reads the facts, moves the action in one transaction and tells.
import {
  MARKETING_ACTION_CLASSES, marketingMustReleasePublic,
  type MarketingAction,
} from "@payroll/contract";
import {
  MARKETING_SILENCE_DEFAULT_HOURS,
  marketingSilenceOnAction, marketingSilenceWhen,
  type MarketingSilenceActionFacts, type MarketingSilenceWindow,
} from "@payroll/engine/marketing";
import { marketingOk, type MarketingStoreOps } from "../ports";
import { marketingKeyedId } from "./common";
import { marketingAboutAction, marketingTalkShut } from "./talk-door";
import { marketingAsked, marketingJudge } from "./queue-judge";
import { marketingTx } from "./queue-seat";
import {
  marketingActRefuse, type MarketingActPorts,
} from "./queue-types";

type Reads = Pick<MarketingStoreOps, "get" | "list">;
type Ports = Pick<MarketingActPorts, "store" | "clock" | "audit"
  | "notify">;
const OPEN = ["stored", "held"];

/** The client's own setting: whole hours, "never", or absent for the
 * default; `unread` when it cannot be read, and then nothing goes. */
export async function marketingSilenceSettingOf(r: Reads,
  client: string): Promise<{ window: MarketingSilenceWindow | undefined;
    unread?: true }> {
  const unread = { window: "never" as const, unread: true as const };
  try {
    const st = await r.get(client, "settings", client);
    if (!st.ok) {
      return st.code === "not-found" ? { window: undefined } : unread;
    }
    const rec = st.record as unknown as Record<string, unknown>;
    if (!Object.hasOwn(rec, "silenceApprovesAfterHours")) {
      return { window: undefined };
    }
    const v = rec["silenceApprovesAfterHours"];
    return { window: v === null ? "never"
      : typeof v === "number" ? v : undefined };
  } catch {
    return unread;
  }
}

export async function marketingSilenceWindowOf(r: Reads, client: string):
  Promise<MarketingSilenceWindow | undefined> {
  return (await marketingSilenceSettingOf(r, client)).window;
}

/** True unless the licence verdict is a plain no. */
export async function marketingRegulatedOf(r: Reads, client: string) {
  const p = await r.get(client, "profile", client);
  return marketingMustReleasePublic(p.ok ? p.record as never : undefined);
}

const kindOf = (a: MarketingAction) => MARKETING_ACTION_CLASSES
  .find((c) => c.id === a.classId)?.kind ?? "internal";

/** What a held piece says in place of a silence date: silence never
 * releases it, a person does. */
export const marketingHeldFilmNote = (held: boolean) => held ? {
  releases: false as const, why: "attention-hold",
  message: "Nobody has watched this film: watch it, then release it. It "
    + "will not go out by itself." } : undefined;

/** The facts the engine judges an action's silence by. */
export function marketingSilenceFacts(a: MarketingAction, p: {
  persons: readonly string[]; now: string; regulated: boolean;
  window: MarketingSilenceWindow | undefined;
}): MarketingSilenceActionFacts {
  return { payloadType: a.payload.type, classKind: kindOf(a),
    classId: a.classId, amount: a.amount, persons: p.persons,
    shownAt: a.shownAt, toldUntil: a.silenceUntil, now: p.now,
    window: p.window,
    regulated: p.regulated, notAfter: a.notAfter };
}

/** What the client's screen says on a waiting piece: when silence will
 * release it, or that it will not, and why. */
export function marketingSilenceNote(a: MarketingAction, p: {
  persons: readonly string[]; now: string; regulated: boolean;
  window: MarketingSilenceWindow | undefined; unread?: true | undefined;
}): Record<string, unknown> {
  if (p.unread) {
    return { releases: false, why: "setting-unread", message: "Nothing "
      + "goes out until your setting can be read again." };
  }
  const w = marketingSilenceWhen(marketingSilenceFacts(a, p));
  return "never" in w ? { releases: false, why: w.never,
    message: w.message } : { releases: true, at: w.at, hours: w.hours,
    setting: "silenceApprovesAfterHours" };
}

/** Allowed by silence, and not stopped since. */
const bySilence = (a: MarketingAction) => a.allowedBy.by === "silence-rule"
  && (a.state === "stored" || a.state === "done");

/** What a client reads on a piece that went out by silence. */
export function marketingWentOutBecause(a: MarketingAction): string | null {
  return bySilence(a) && a.allowedBy.by === "silence-rule"
    ? `It went out because no answer came within ${a.allowedBy.hours} `
      + "hours (your silence setting)." : null;
}

/** The pieces that went out by silence, each with the sentence the
 * client's screen shows beside it. */
export async function marketingSilenceSent(r: Reads, client: string):
  Promise<{ action: string; platform: string | null; says: string }[]> {
  const l = await r.list(client, "action", bySilence);
  return l.ok ? l.records.map((x) => ({ action: x.record.id,
    platform: x.record.platform ?? null,
    says: marketingWentOutBecause(x.record)! })) : [];
}

/** The date to keep for a screen shown at `now`: never earlier than
 * one already told. */
function toldOf(got: MarketingAction, shownAt: string, now: string,
  window: MarketingSilenceWindow | undefined): string {
  if (window === "never") return "never";
  const was = got.silenceUntil;
  const from = was === "never" ? now : shownAt;
  const hours = Math.max(window ?? MARKETING_SILENCE_DEFAULT_HOURS,
    MARKETING_SILENCE_DEFAULT_HOURS);
  const next = new Date(Date.parse(from) + hours * 3_600_000)
    .toISOString();
  return was !== undefined && was !== "never"
    && Date.parse(was) >= Date.parse(next) ? was : next;
}

/** Stamps when the client was first shown a waiting piece, and the date
 * its screen told. An unread setting tells no date. A lost race is
 * left: the next reading stamps it. */
export async function marketingStampShown(s: MarketingStoreOps,
  client: string, ids: readonly string[], now: string) {
  const set = await marketingSilenceSettingOf(s, client);
  for (const id of ids) {
    const got = await s.get(client, "action", id);
    if (!got.ok || !OPEN.includes(got.record.state)) continue;
    const shownAt = got.record.shownAt ?? now;
    const until = set.unread ? got.record.silenceUntil
      : toldOf(got.record, shownAt, now, set.window);
    if (got.record.shownAt !== undefined
      && got.record.silenceUntil === until) continue;
    await s.replace(client, "action", { ...got.record, shownAt,
      ...(until === undefined ? {} : { silenceUntil: until }) },
    got.version);
  }
}

export type MarketingSilenceDone = { action: string; hours: number;
  window: number };

async function one(ports: Ports, client: string, id: string,
  now: string, window: MarketingSilenceWindow | undefined) {
  let out: MarketingSilenceDone | undefined;
  const tx = await marketingTx(ports.store, client, async (s) => {
    const got = await s.get(client, "action", id);
    if (!got.ok || !OPEN.includes(got.record.state)
      || got.record.allowedBy.by !== "awaiting") return marketingOk();
    const a = got.record;
    const j = await marketingJudge(s, ports, client, [a], []);
    if (!j.ok) return j;
    const persons = marketingAsked(j.judged[0]!.answer);
    const regulated = await marketingRegulatedOf(s, client);
    const v = marketingSilenceOnAction(marketingSilenceFacts(a,
      { persons: persons ?? [], now, regulated, window }));
    if (!v.approved) return marketingOk();
    if (await marketingTalkShut(s, client,
      await marketingAboutAction(s, a))) return marketingOk();
    const next: MarketingAction = { ...a,
      state: a.state === "held" ? "stored" : a.state, allowedBy: {
        by: "silence-rule", setting: "silenceApprovesAfterHours",
        hours: v.window } };
    // Stamped only if the engine would then carry it out: a flag, an
    // attention hold or a platform hold keeps the piece waiting.
    const then = await marketingJudge(s, ports, client, [next], []);
    if (!then.ok) return then;
    if (!then.judged[0]!.answer.ok) return marketingOk();
    const put = await s.replace(client, "action", next, got.version);
    if (!put.ok) return marketingActRefuse("store-failed", put.message);
    out = { action: id, hours: v.hoursWaited, window: v.window };
    return marketingOk();
  });
  return tx.ok ? out : undefined;
}

/** Releases, by the rule, each held post of this client that waited
 * past its hours; the audit entry and the client's notice follow. */
export async function marketingSilenceSweep(ports: Ports,
  client: string, now: string, window: MarketingSilenceWindow | undefined):
  Promise<MarketingSilenceDone[]> {
  const l = await ports.store.list(client, "action", (a) =>
    OPEN.includes(a.state) && a.allowedBy.by === "awaiting"
    && a.shownAt !== undefined);
  if (!l.ok) return [];
  const done: MarketingSilenceDone[] = [];
  for (const x of l.records) {
    const d = await one(ports, client, x.record.id, now, window);
    if (!d) continue;
    const id = marketingKeyedId("silence-action", client, d.action);
    await ports.audit.append(client, { who: { kind: "agent",
      agent: "account-manager" }, at: now, kind: "release",
    refersTo: [d.action], idempotencyKey: marketingKeyedId("audit", id) });
    const sw = await ports.store.get(client, "switch", client);
    if (sw.ok) await ports.notify.put(client, { to: { kind: "user",
      userId: sw.record.changedBy.userId, role: "client-owner" },
    kind: "to-read", refersTo: [d.action],
    idempotencyKey: marketingKeyedId("tell", id) });
    done.push(d);
  }
  return done;
}
