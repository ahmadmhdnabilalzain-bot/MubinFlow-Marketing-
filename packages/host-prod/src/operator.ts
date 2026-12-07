// The operator's settings, read from the Store (the fixture is the
// first seed only) and changed by one service: the multiplier and the
// other settings, the cost table's rows, each client's daily budget,
// the study fee and the vendors' limits. Only an operator may change
// anything, and every change is an entry in the operator's audit trail.
import { createHash } from "node:crypto";
import {
  MarketingOperatorSettings, MarketingSigner,
} from "@payroll/contract";
import {
  marketingFixture, marketingOk, marketingRefuse,
  marketingStoredSettings, type MarketingAnswer, type MarketingPorts,
} from "@payroll/marketing/marketing";
import type { SqlRunner } from "@payroll/marketing-host-pg";
import {
  setBudget, setLimits, type LimitRow,
} from "@payroll/marketing-queue";
import { pgKeyValue } from "./kv";

/** The holder the operator's records are kept under. */
export const OPERATOR = "operator";

type Code = "not-permitted" | "invalid-input" | "unavailable";
type A = MarketingAnswer<{ version?: number }, Code>;
export type PriceRow = { input: number; output: number;
  cacheWrite5m: number; cacheRead: number };

const seed = () => MarketingOperatorSettings.parse(
  marketingFixture("operator-settings"));

/** The id an audit entry refers to: a UUID made from what changed. */
function refOf(what: string, detail: string, at: string): string {
  const h = createHash("sha256").update(`${what}|${detail}|${at}`)
    .digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${
    h.slice(17, 20)}-${h.slice(20, 32)}`;
}

export function operatorService(ports: MarketingPorts, db: SqlRunner,
  now: () => string) {
  const read = marketingStoredSettings(ports.store, OPERATOR, seed());
  const costs = pgKeyValue(db, "cost-table", now);
  const limits = pgKeyValue(db, "platform-limits", now);
  const audit = async (who: unknown, what: string, detail = ""):
  Promise<A> => {
    const s = MarketingSigner.safeParse(who);
    if (!s.success || s.data.role !== "operator") {
      return marketingRefuse("not-permitted", "only an operator changes "
        + "the operator's settings");
    }
    const r = await ports.audit.append(OPERATOR, { who: { kind: "signer",
      signer: s.data }, at: now(), kind: "setting",
      refersTo: [refOf(what, detail, now())] });
    return r.ok ? marketingOk({}) : marketingRefuse("unavailable",
      r.message);
  };
  return {
    read,
    /** Stores the first version from the fixture, once. */
    async seed(by: unknown): Promise<void> {
      const l = await ports.store.list(OPERATOR, "operator-settings");
      if (l.ok && l.records.length > 0) return;
      await ports.store.create(OPERATOR, "operator-settings", { version: 1,
        settings: seed(), changedBy: by, changedAt: now() });
    },
    /** The operator's tables (default mix, published figures), from the
     * fixtures as a first seed; the published figures start empty. The
     * cost table is never seeded: the fixture's figures are a
     * demonstration and price no real client; the operator sets it. */
    async seedTables(): Promise<void> {
      const day = now().slice(0, 10);
      for (const [c, rec] of [["default-mix", marketingFixture(
        "default-mix")],
      ["published-figures", { version: 1, updatedOn: day, rows: [] }]] as
        const) {
        const l = await ports.store.list(OPERATOR, c);
        if (!(l.ok && l.records.length > 0)) {
          await ports.store.create(OPERATOR, c, rec as never);
        }
      }
    },
    /** A new version: the settings with `patch` laid over them. */
    async change(who: unknown, patch: Record<string, unknown>):
    Promise<A> {
      const ok = await audit(who, "settings", JSON.stringify(patch));
      if (!ok.ok) return ok;
      const next = MarketingOperatorSettings.safeParse({
        ...await read(), ...patch });
      if (!next.success) return marketingRefuse("invalid-input",
        next.error.issues.map((i) => i.message).join("; ").slice(0, 200));
      const l = await ports.store.list(OPERATOR, "operator-settings");
      const version = 1 + (l.ok ? Math.max(0, ...l.records.map((r) =>
        r.record.version)) : 0);
      const w = await ports.store.create(OPERATOR, "operator-settings",
        { version, settings: next.data, changedBy: MarketingSigner
          .parse(who), changedAt: now() });
      return w.ok ? marketingOk({ version })
        : marketingRefuse("unavailable", w.message);
    },
    /** A new version of the operator's cost table. */
    async costTable(who: unknown, table: unknown): Promise<A> {
      const ok = await audit(who, "cost-table-version");
      if (!ok.ok) return ok;
      const l = await ports.store.list(OPERATOR, "cost-table");
      const version = 1 + (l.ok ? Math.max(0, ...l.records.map((r) =>
        r.record.version)) : 0);
      const w = await ports.store.create(OPERATOR, "cost-table",
        { ...(table as object), version } as never);
      return w.ok ? marketingOk({ version }) : marketingRefuse(
        "invalid-input", w.message.slice(0, 200));
    },
    /** The limit on an account's publishing a platform, where its own
     * pages state none (an account's actions per day, say). */
    async platformLimit(who: unknown, platform: string, q: {
      amount: number; per: "minute" | "hour" | "day" | "month" }):
    Promise<A> {
      if (!Number.isInteger(q.amount) || q.amount < 1) {
        return marketingRefuse("invalid-input", "a whole number above 0");
      }
      const ok = await audit(who, "platform-limit",
        `${platform}=${q.amount}/${q.per}`);
      if (!ok.ok) return ok;
      await limits.put(platform, JSON.stringify({ ...q,
        heldBy: "account" }));
      return marketingOk({});
    },
    /** The operator's limit for a platform, if set. */
    async platformLimitOf(platform: string) {
      const v = await limits.get(platform);
      return v === undefined ? undefined : JSON.parse(v) as {
        amount: number; per: "minute" | "hour" | "day" | "month";
        heldBy: "account" };
    },
    /** A client's budget for a Gulf day, in millionths of a dollar. */
    async budget(who: unknown, client: string, dailyMicros: number):
    Promise<A> {
      if (!Number.isInteger(dailyMicros) || dailyMicros < 0) {
        return marketingRefuse("invalid-input", "a whole number, or 0");
      }
      const ok = await audit(who, "budget", `${client}=${dailyMicros}`);
      if (!ok.ok) return ok;
      await setBudget(db, client, dailyMicros);
      return marketingOk({});
    },
    /** A vendor's limits (rows read from the vendor's own page). */
    async limits(who: unknown, rows: LimitRow[]): Promise<A> {
      const ok = await audit(who, "limits", JSON.stringify(rows));
      if (!ok.ok) return ok;
      await setLimits(db, rows);
      return marketingOk({});
    },
    /** A row of the cost table: what a model costs. */
    async price(who: unknown, model: string, row: PriceRow): Promise<A> {
      const ok = await audit(who, "cost-table",
        `${model}=${JSON.stringify(row)}`);
      if (!ok.ok) return ok;
      await costs.put(model, JSON.stringify(row));
      return marketingOk({});
    },
    /** The rows the operator has set, to lay over the data file's. */
    async prices(): Promise<Record<string, PriceRow>> {
      const out: Record<string, PriceRow> = {};
      for (const k of await costs.keys("")) {
        out[k] = JSON.parse((await costs.get(k))!) as PriceRow;
      }
      return out;
    },
  };
}
export type OperatorService = ReturnType<typeof operatorService>;
