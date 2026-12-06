import { z } from "zod";
import {
  MarketingAction,
  MarketingClientId,
  MarketingConnectionState,
  MarketingPlatformId,
  Timestamp,
} from "@payroll/contract";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";

/** Every reason the due list cannot be made. */
export const MARKETING_DUE_CODES = ["invalid-request"] as const;
/** A reason the due list cannot be made. */
export type MarketingDueCode = (typeof MARKETING_DUE_CODES)[number];

/** Every reason a due action is held back. */
export const MARKETING_HELD_CODES = [
  "connection-not-linked",
  "daily-limit",
  "shared-quota",
] as const;
/** A reason a due action is held back. */
export type MarketingHeldCode = (typeof MARKETING_HELD_CODES)[number];

const Input = z.strictObject({
  now: Timestamp,
  items: z.array(z.strictObject({
    action: MarketingAction,
    platform: MarketingPlatformId.optional(),
  })),
  connections: z.array(z.strictObject({
    client: MarketingClientId,
    platform: MarketingPlatformId,
    state: MarketingConnectionState,
  })),
  daily: z.array(z.strictObject({
    client: MarketingClientId,
    platform: MarketingPlatformId,
    limit: z.number().int().min(0),
    doneToday: z.number().int().min(0),
  })),
  shared: z.array(z.strictObject({
    platform: MarketingPlatformId,
    remaining: z.number().int().min(0),
  })),
});

/** The time, the stored actions and the limits the host knows. */
export type MarketingDueInput = z.input<typeof Input>;

/** The actions to carry out now, in order, and those held with why. */
export type MarketingDueAnswer =
  | { ok: true; now: string[];
    held: { action: string; code: MarketingHeldCode; message: string }[] }
  | MarketingRefusal<MarketingDueCode>;

type Parsed = z.infer<typeof Input>;
type Item = Parsed["items"][number];
const MESSAGES: Record<MarketingHeldCode, string> = {
  "connection-not-linked": "The platform is not linked: link it again.",
  "daily-limit": "The platform's limit for the day is reached.",
  "shared-quota": "The shared quota is used up for now.",
};
const time = (t: string) => Date.parse(t);
const byDue = (a: Item, b: Item) => time(a.action.dueAt) - time(b.action.dueAt)
  || a.action.id.localeCompare(b.action.id);

function turns(items: Item[]): Item[] {
  const by = new Map<string, Item[]>();
  for (const it of [...items].sort(byDue)) {
    by.set(it.action.client, [...(by.get(it.action.client) ?? []), it]);
  }
  const order = [...by.values()].sort((a, b) => byDue(a[0]!, b[0]!));
  const out: Item[] = [];
  for (let round = 0; out.length < items.length; round++) {
    for (const queue of order) {
      const it = queue[round];
      if (it) out.push(it);
    }
  }
  return out;
}

function blocked(p: Parsed, it: Item, used: Map<string, number>,
  shared: Map<string, number>): MarketingHeldCode | null {
  const { platform } = it;
  if (!platform) return null;
  const c = it.action.client;
  const link = p.connections.find((x) => x.client === c
    && x.platform === platform);
  if (link?.state !== "linked") return "connection-not-linked";
  const day = p.daily.find((x) => x.client === c && x.platform === platform);
  const key = `${c}/${platform}`;
  if (day && day.doneToday + (used.get(key) ?? 0) >= day.limit) {
    return "daily-limit";
  }
  if (shared.has(platform) && shared.get(platform)! < 1) {
    return "shared-quota";
  }
  return null;
}

/** Which stored actions are due now, within the limits, shared fairly. */
export function marketingDue(input: MarketingDueInput): MarketingDueAnswer {
  const r = Input.safeParse(input);
  if (!r.success) {
    return marketingRefuse("invalid-request", "The request is not valid.");
  }
  const p = r.data;
  const due = p.items.filter((i) => i.action.state === "stored"
    && time(i.action.dueAt) <= time(p.now));
  const used = new Map<string, number>();
  const shared = new Map(p.shared.map((s) => [s.platform, s.remaining]));
  const take: Item[] = [];
  const held: Extract<MarketingDueAnswer, { ok: true }>["held"] = [];
  for (const it of turns(due)) {
    const why = blocked(p, it, used, shared);
    if (why) {
      held.push({ action: it.action.id, code: why, message: MESSAGES[why] });
      continue;
    }
    take.push(it);
    if (!it.platform) continue;
    const key = `${it.action.client}/${it.platform}`;
    used.set(key, (used.get(key) ?? 0) + 1);
    if (shared.has(it.platform)) {
      shared.set(it.platform, shared.get(it.platform)! - 1);
    }
  }
  return { ok: true, now: take.sort(byDue).map((i) => i.action.id), held };
}

