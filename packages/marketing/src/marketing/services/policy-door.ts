// The sector and platform gate at the doors where words leave for the
// public (LEDGER 4kg): a banned sector is refused; anything the gate
// holds or wants read waits for a person, because unread counts as not
// shown. A pass is "within the rules we hold", never "legal".
import { MARKETING_ACTION_CLASSES } from "@payroll/contract";
import { marketingPreflightPolicy } from "@payroll/engine/marketing";
import type { MarketingStoreOps } from "../ports";

export type MarketingPolicyVerdict = { kind: "pass" }
  | { kind: "barred" | "person"; why: string;
    /** The gate could not run: nobody's approval stands in for it. */
    unread?: true };

/** Adverts that run words: the other paid actions move money only. */
const ADVERTS = ["run-creative-in-paid", "launch-or-unpause-campaign",
  "auto-create-ads-or-targeting", "send-boost-brief"];

/** Whether this action puts words in front of people. */
export function marketingPolicyApplies(action: string): boolean {
  const kind = MARKETING_ACTION_CLASSES.find((c) => c.id === action)?.kind;
  return kind === "public" || kind === "sent-to-people"
    || ADVERTS.includes(action);
}

/** Every string a body holds, joined: what a reader of it would see. */
export function marketingWordsOf(v: unknown): string {
  if (typeof v === "string") return v;
  if (v === null || typeof v !== "object") return "";
  return Object.values(v).map(marketingWordsOf).filter(Boolean).join("\n");
}

export async function marketingPolicyDoor(
  store: Pick<MarketingStoreOps, "get">, client: string, text: string,
  today: string): Promise<MarketingPolicyVerdict> {
  const p = await store.get(client, "profile", client);
  if (!p.ok && p.code !== "not-found") {
    return { kind: "person", unread: true,
      why: "the client's sector cannot be read" };
  }
  const r = p.ok ? p.record.regulated : undefined;
  const declaredSectors = r && r.verdict !== "not-regulated"
    ? r.sectors : [];
  const got = marketingPreflightPolicy({ text, today, declaredSectors });
  if (!got.ok) return { kind: "person", unread: true,
    why: "the words cannot be checked" };
  if (got.outcome === "pass") return { kind: "pass" };
  const barred = got.findings.find((f) => f.rule === "banned-sector");
  return barred ? { kind: "barred", why: barred.reason }
    : { kind: "person", why: got.findings.map((f) => f.reason).join(" ") };
}
