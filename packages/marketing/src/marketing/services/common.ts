// Small helpers the meter and billing share: ids made from a key,
// audit entries, notices, and the checks every method makes at its door.
import { createHash } from "node:crypto";
import {
  marketingLooksLikeCardNumber, type MarketingAuditEntry,
} from "@payroll/contract";
import type { z } from "zod";
import {
  marketingRefuse, type MarketingAnswer, type MarketingPorts,
  type MarketingRefusal,
} from "../ports";

/** A UUID-shaped id made from parts: the same parts, the same id. */
export function marketingKeyedId(...parts: string[]): string {
  const h = createHash("sha256").update(parts.join("\u0000"))
    .digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-`
    + `8${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

/** The who of an audit entry. */
export type MarketingWho = MarketingAuditEntry["who"];

/** The agent the meter's own moves are written under. */
export const MARKETING_METER_ACTOR: MarketingWho = {
  kind: "agent", agent: "operations-manager",
};

/** Appends an audit entry now; says whether it was kept. */
export async function marketingAuditNow(
  ports: Pick<MarketingPorts, "clock" | "audit">, client: string,
  who: MarketingWho,
  kind: MarketingAuditEntry["kind"], refersTo: string[],
): Promise<MarketingRefusal<"audit-failed"> | null> {
  const now = await ports.clock.now();
  if (!now.ok) return marketingRefuse("audit-failed", "no clock");
  const r = await ports.audit.append(client,
    { who, at: now.instant, kind, refersTo });
  return r.ok ? null : marketingRefuse("audit-failed", r.message);
}

/** The instant now, or a refusal. */
export async function marketingNow(
  ports: Pick<MarketingPorts, "clock">,
): Promise<MarketingAnswer<{ instant: string }, "no-clock">> {
  const r = await ports.clock.now();
  return r.ok ? r : marketingRefuse("no-clock", "the clock is down");
}

type Notify = Pick<MarketingPorts, "notify">;
/** The kinds of notice, as the contract names them. */
export type MarketingNoticeKind =
  "failure-notice" | "to-read" | "to-approve" | "operator-advice";

/** Tells a client's user; `refersTo` names what it is about. */
export async function marketingTellUser(
  p: Notify, client: string, who: { userId: string; role: string },
  kind: MarketingNoticeKind, refersTo: string[],
): Promise<void> {
  if (who.role !== "client-owner" && who.role !== "client-member") return;
  const to = { kind: "user", userId: who.userId, role: who.role } as const;
  await p.notify.put(client, { to, kind, refersTo });
}

/** Tells the operator, in their inbox. */
export async function marketingTellOperator(
  p: Notify, client: string, refersTo: string[],
): Promise<void> {
  await p.notify.put(client, { to: { kind: "operator" },
    kind: "operator-advice", refersTo });
}

const TEXT_KEYS = new Set(["reason", "creditNote", "provider", "cardRef",
  "note"]);

function holdsCard(v: unknown, depth: number): boolean {
  if (depth > 5 || v === null || typeof v !== "object") return false;
  for (const [k, x] of Object.entries(v)) {
    if (TEXT_KEYS.has(k) && typeof x === "string"
      && marketingLooksLikeCardNumber(x)) return true;
    if (holdsCard(x, depth + 1)) return true;
  }
  return false;
}

/** The checks at a method's door: free text that could be a card number
 * is refused first, then the input is parsed against its schema. */
export function marketingDoor<S extends z.ZodType>(
  schema: S, input: unknown,
): MarketingAnswer<{ value: z.infer<S> }, "bad-input"
  | "card-number-refused"> {
  if (holdsCard(input, 0)) {
    return marketingRefuse("card-number-refused",
      "free text may not hold a card number");
  }
  const r = schema.safeParse(input);
  if (r.success) return { ok: true, value: r.data };
  const at = r.error.issues.slice(0, 3)
    .map((i) => i.path.map(String).join(".") || "(input)").join(", ");
  return marketingRefuse("bad-input", `not in its shape: ${at}`);
}

/** Runs a method so that nothing it does can throw to its caller. */
export async function marketingSafely<R extends { ok: boolean }, X>(
  run: () => Promise<R>, otherwise: (m: string) => X,
): Promise<R | X> {
  try {
    return await run();
  } catch {
    return otherwise("something went wrong inside; nothing was kept");
  }
}

/** The answer when something failed inside a method. */
export const marketingRefuseInternal = (message: string) =>
  marketingRefuse("internal-error", message);
