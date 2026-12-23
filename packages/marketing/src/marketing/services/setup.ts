// The client's set-up, one step at a time: the business, the kinds of
// content, the two sums, the platforms ticked and the silence window.
// Each step is the client owner's, kept in one transaction with the
// scope worked out again, and leaves an audit entry. A step may be
// left and resumed: each writes only what it is about. Nothing is
// linked here: a ticked platform is a link the client gave.
import {
  MarketingClientIntake, MarketingClientProfile,
  type MarketingClientSettings,
} from "@payroll/contract";
import {
  marketingDayPeriodKey, marketingPeriodFrom, marketingPeriodKey,
} from "@payroll/contract";
import { marketingOk, type MarketingStoreOps } from "../ports";
import { marketingBudgetPeriodFor } from "./period-at";
import {
  marketingDoor, marketingKeyedId, marketingRefuseInternal,
  marketingSafely, marketingUnread,
} from "./common";
import { marketingAuditSigner, marketingSeat, marketingTx,
} from "./queue-seat";
import {
  marketingActRefuse, type MarketingActAnswer, type MarketingActPorts,
} from "./queue-types";
import {
  MarketingSetupBudgetsIn, MarketingSetupBusinessIn,
  MarketingSetupChoicesIn, MarketingSetupContentIn,
  MarketingSetupPlatformsIn,
  MarketingSetupSilenceIn,
} from "./setup-input";
import { marketingSetupRescope } from "./setup-scope";

type Ports = MarketingActPorts;
type Said = MarketingActAnswer<{ already: boolean }>;
type Body = (s: MarketingStoreOps, now: string, period: string) =>
  Promise<{ ok: true } | { ok: false; message: string }>;
const OWNER = ["client-owner"] as const;

/** Makes the set-up steps. */
export function marketingSetup(ports: Ports) {
  const guard = <R extends { ok: boolean }>(f: (i: unknown) => Promise<R>) =>
    (i: unknown) => marketingSafely(() => f(i), marketingRefuseInternal);
  return {
    /** The business: names, sector, languages, where. */
    saveBusiness: guard((i) => business(ports, i)),
    /** The kinds of content, or the experts decide. */
    saveContentChoice: guard((i) => content(ports, i)),
    /** The two sums; with none given, no budget is kept. */
    saveBudgets: guard((i) => budgets(ports, i)),
    /** The platforms ticked and each account's address. */
    savePlatforms: guard((i) => platforms(ports, i)),
    /** The five choices and the Arabic box. */
    saveChoices: guard((i) => choices(ports, i)),
    /** The hours of silence that count as approval; null: never. */
    saveSilence: guard((i) => silence(ports, i)),
  };
}

/** The set-up steps. */
export type MarketingSetup = ReturnType<typeof marketingSetup>;

/** A step keeps its records under the client's period of the day (its
 * plan, its budget or its order). With none, `startWith` opens one: by
 * default the day alone (the client has not chosen a period yet); the
 * budget step opens the days the client states, or says there is none.
 * Never a month (LEDGER 4nr). */
async function step(p: Ports, client: string, session: string, what: string,
  body: Body, startWith: (day: string) => string | null =
  marketingDayPeriodKey): Promise<Said> {
  const seat = await marketingSeat(p, session, client, OWNER);
  const day = await p.clock.localDate();
  if (!seat.ok) return seat;
  if (!day.ok) return marketingActRefuse("no-clock", day.message);
  const held = await marketingBudgetPeriodFor(p.store, client, day.date);
  // a day alone is where a step filed before the client chose a period:
  // a period the client states now replaces it
  const stated = startWith(day.date);
  const today = marketingDayPeriodKey(day.date);
  const period = held === null || (held.endsWith("-1d") && stated !== null
    && (held === today || !stated.endsWith("-1d"))) ? stated : held;
  if (period === null) return marketingActRefuse("facts-missing",
    "choose the period of the plan first: its start and its days");
  const tx = await marketingTx(p.store, client, async (s) => {
    const r = await body(s, seat.now, period);
    return r.ok ? marketingOk({}) : marketingActRefuse("store-failed",
      r.message);
  });
  if (!tx.ok) return tx as never;
  const a = await marketingAuditSigner(p, client, seat.signer, seat.now,
    "setting", [marketingKeyedId("setup", client, what)],
    marketingKeyedId("audit-setup", client, what, seat.now));
  return a.ok ? marketingOk({ already: false }) : a;
}

const unread = { ok: false as const,
  message: "what is saved cannot be read: nothing was changed" };

const put = async (s: MarketingStoreOps, client: string, c: any,
  key: string, rec: object) => {
  const got = await s.get(client, c, key);
  if (marketingUnread(got)) return got as never;
  return got.ok ? s.replace(client, c, rec as never, got.version)
    : s.create(client, c, rec as never);
};

async function business(p: Ports, input: unknown): Promise<Said> {
  const d = marketingDoor(MarketingSetupBusinessIn, input);
  if (!d.ok) return d;
  const i = d.value;
  return step(p, i.client, i.session, "business", async (s, now, period) => {
    const held = await s.get(i.client, "profile", i.client);
    if (marketingUnread(held)) return unread;
    // an answer on the sector is the licence's to give; until then it
    // is unsure, and the client's own word is the source
    const regulated = held.ok ? held.record.regulated
      : { verdict: "unsure" as const, source: "client-stated" as const,
        sectors: [], decidedAt: now };
    // a profile made here is a self-serve one; a held profile keeps
    // the way it came (the join of the set-up path writes that)
    const rec = MarketingClientProfile.safeParse({
      links: held.ok ? held.record.links : [], ...(held.ok ? held.record : {}),
      cameBy: held.ok ? held.record.cameBy : "self-serve",
      client: i.client, names: i.names, sector: i.sector,
      languages: i.languages, regulated });
    if (!rec.success) return { ok: false, message: "profile not valid" };
    const w = await put(s, i.client, "profile", i.client, rec.data);
    if (!w.ok) return { ok: false, message: w.message };
    if (i.where === undefined) return { ok: true };
    const intake = await s.get(i.client, "intake", i.client);
    if (marketingUnread(intake)) return unread;
    const n = await put(s, i.client, "intake", i.client,
      noted(intake, i, now));
    return n.ok ? { ok: true } : { ok: false, message: n.message };
  });
}

type Got = Awaited<ReturnType<MarketingStoreOps["get"]>>;
function noted(held: Got, i: { client: string; where?: string | undefined },
  now: string) {
  const base = (held as any).ok ? (held as any).record
    : MarketingClientIntake.parse({ client: i.client, files: [],
      socialLinks: [], notesData: "", submittedAt: now });
  const rest = String(base.notesData).split("\n")
    .filter((l) => !l.startsWith("Where: "));
  return { ...base, submittedAt: now,
    notesData: [...rest, `Where: ${i.where}`].join("\n").trim() };
}

async function content(p: Ports, input: unknown): Promise<Said> {
  const d = marketingDoor(MarketingSetupContentIn, input);
  if (!d.ok) return d;
  const i = d.value;
  return step(p, i.client, i.session, "content", async (s, _n, period) => {
    const w = await put(s, i.client, "content-choice", i.client,
      { client: i.client, ...i.choice });
    return w.ok ? marketingSetupRescope(s, i.client, period)
      : { ok: false, message: w.message };
  });
}

async function budgets(p: Ports, input: unknown): Promise<Said> {
  const d = marketingDoor(MarketingSetupBudgetsIn, input);
  if (!d.ok) return d;
  const i = d.value;
  if (i.contentCreating === undefined && i.boostingAndOthers === undefined) {
    return marketingOk({ already: true });
  }
  const today = await p.clock.localDate();
  if (!today.ok) return marketingActRefuse("no-clock", today.message);
  const stated = i.days === undefined ? null
    : marketingPeriodFrom(i.start ?? today.date, i.days);
  if (stated && stated.end < today.date) {
    return marketingActRefuse("facts-missing", "that period has already "
      + "ended: choose a later start or more days");
  }
  return step(p, i.client, i.session, "budgets", async (s, now, period) => {
    const w = await put(s, i.client, "period-budget", period, {
      client: i.client, period, enteredAt: now,
      budgets: { contentCreating: i.contentCreating ?? "0.00",
        boostingAndOthers: i.boostingAndOthers ?? "0.00" },
      // the days are kept only with the period they were stated for
      ...(i.days === undefined || !period.endsWith(`-${i.days}d`) ? {}
        : { days: i.days }) });
    return w.ok ? marketingSetupRescope(s, i.client, period)
      : { ok: false, message: w.message };
  }, () => stated ? marketingPeriodKey(stated) : null);
}

async function platforms(p: Ports, input: unknown): Promise<Said> {
  const d = marketingDoor(MarketingSetupPlatformsIn, input);
  if (!d.ok) return d;
  const i = d.value;
  return step(p, i.client, i.session, "platforms", async (s, now, period) => {
    const held = await s.get(i.client, "intake", i.client);
    if (marketingUnread(held)) return unread;
    const base = held.ok ? held.record : MarketingClientIntake.parse({
      client: i.client, files: [], socialLinks: [], notesData: "",
      submittedAt: now });
    const w = await put(s, i.client, "intake", i.client, { ...base,
      socialLinks: i.platforms, submittedAt: now });
    return w.ok ? marketingSetupRescope(s, i.client, period)
      : { ok: false, message: w.message };
  });
}

async function silence(p: Ports, input: unknown): Promise<Said> {
  const d = marketingDoor(MarketingSetupSilenceIn, input);
  if (!d.ok) return d;
  const i = d.value;
  return step(p, i.client, i.session, "silence", async (s, now) => {
    const held = await s.get(i.client, "settings", i.client);
    if (marketingUnread(held)) return unread;
    const cur: MarketingClientSettings = held.ok ? held.record
      : { client: i.client, replies: null, arabicCheck: true,
        changedAt: now };
    const w = await put(s, i.client, "settings", i.client, { ...cur,
      silenceApprovesAfterHours: i.hours, changedAt: now });
    return w.ok ? { ok: true } : { ok: false, message: w.message };
  });
}

async function choices(p: Ports, input: unknown): Promise<Said> {
  const d = marketingDoor(MarketingSetupChoicesIn, input);
  if (!d.ok) return d;
  const { session, client, ...picked } = d.value;
  return step(p, client, session, "choices", async (s, now) => {
    const held = await s.get(client, "settings", client);
    if (marketingUnread(held)) return unread;
    const cur: MarketingClientSettings = held.ok ? held.record
      : { client, replies: null, arabicCheck: true, changedAt: now };
    const w = await put(s, client, "settings", client, { ...cur, ...picked,
      changedAt: now });
    return w.ok ? { ok: true } : { ok: false, message: w.message };
  });
}
