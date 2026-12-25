// One value for one question (the brief chat asks what the start form
// already holds): the form's answer is shown to the client, and a new
// answer changes the order itself before it is paid, its price too.
import type { MarketingStartFormPort } from "@payroll/marketing/marketing";
import type { Book } from "@payroll/marketing-signup";
import type { SqlRunner } from "@payroll/marketing-host-pg";
import { adsFormStore, type AdsFormStore } from "./ads-form";
import type { ServiceRecords } from "@payroll/marketing-worker-service";
import { pgRecords } from "./kv";
import {
  readSearchForm, SEARCH_FORM, SEARCH_GOALS,
} from "./search-form";
import {
  FORM_COLLECTION, piecesForPackage, readSocialForm, SOCIAL_GOALS,
} from "./social-form";

type Deps = { records: ServiceRecords; ads: AdsFormStore;
  book: Pick<Book, "order" | "saveOrder"> };

/** One asked-again question: its words now, and the change to make. */
type Held = { value: string;
  change(said: string): Promise<string | null> };

const PAID = "The order is paid, so this stays as ordered.";
const oneOf = (all: readonly string[], said: string) =>
  all.filter((g) => said.toLowerCase().includes(g));
const choose = (all: readonly string[]) =>
  `Say which of these it is: ${all.join(", ")}.`;

const posts = (n: 1 | 2) => `${piecesForPackage(n)} posts a month`;

const packageSaid = (said: string): 1 | 2 | null => {
  const named = /package\s*([12])\b/i.exec(said)?.[1];
  const hit = ([1, 2] as const).filter((n) => named === String(n)
    || new RegExp(`\\b${piecesForPackage(n)}\\b`).test(said));
  return hit.length === 1 ? hit[0]! : null;
};

async function social(d: Deps, c: string, o: string):
Promise<Record<string, Held>> {
  const f = await readSocialForm(d.records, c, o);
  if (!f) return {};
  const put = (next: object) => d.records.put(FORM_COLLECTION,
    `${c}/${o}`, { ...f, ...next });
  return {
    goal: { value: f.goal, change: async (said) => {
      const [goal, more] = oneOf(SOCIAL_GOALS, said);
      if (!goal || more) return choose(SOCIAL_GOALS);
      if (goal !== f.goal) await put({ goal });
      return null;
    } },
    cadence: { value: posts(f.package), change: async (said) => {
      const pkg = packageSaid(said);
      if (!pkg) return `Say ${posts(1)} or ${posts(2)}.`;
      if (pkg === f.package) return null;
      const order = await d.book.order(c, o);
      if (order) await d.book.saveOrder({ ...order, package: pkg });
      const { videoSplit: _old, ...rest } = f;
      await d.records.put(FORM_COLLECTION, `${c}/${o}`,
        { ...(pkg === 1 ? rest : f), package: pkg });
      return null;
    } },
  };
}

async function paidAds(d: Deps, c: string, o: string):
Promise<Record<string, Held>> {
  const f = await d.ads.read(o);
  if (!f || f.client !== c) return {};
  const save = async (next: { goal?: string; budget?: number }) => {
    const r = await d.ads.save(c, o, { platforms: f.platforms,
      goal: next.goal ?? f.goal, emirates: f.emirates,
      languages: f.languages, tier: f.package.tier,
      monthlyAdBudgetAed: next.budget ?? f.adBudget.monthlyAed,
      ...(f.destination ? { destination: f.destination } : {}),
      ...(f.accounts ? { accounts: f.accounts } : {}) });
    return r.ok ? null : r.why;
  };
  return {
    goal: { value: f.goal, change: async (said) => {
      if (said.toLowerCase().includes(f.goal)) return null;
      return save({ goal: said.trim().toLowerCase().split(/\W+/)[0]! });
    } },
    budget: { value: `AED ${f.adBudget.monthlyAed} a month`,
      change: async (said) => {
        const n = Number(/\d[\d,]*/.exec(said)?.[0]?.replace(/,/g, ""));
        if (!n) return "Say the monthly ad budget as a sum in AED.";
        return n === f.adBudget.monthlyAed ? null : save({ budget: n });
      } },
  };
}

async function search(d: Deps, c: string, o: string):
Promise<Record<string, Held>> {
  const f = await readSearchForm(d.records, c, o);
  if (!f) return {};
  return { goal: { value: f.goals.join(", "), change: async (said) => {
    const goals = oneOf(SEARCH_GOALS, said).slice(0, 3);
    if (goals.length === 0) return choose(SEARCH_GOALS);
    await d.records.put(SEARCH_FORM, `${c}/${o}`, { ...f, goals });
    return null;
  } } };
}

const held = async (d: Deps, c: string, o: string) => ({
  ...await social(d, c, o), ...await paidAds(d, c, o),
  ...await search(d, c, o) });

export function startFormPort(d: Deps): MarketingStartFormPort {
  return {
    read: async (c, o) => Object.fromEntries(Object.entries(
      await held(d, c, o)).map(([f, x]) => [f, x.value])),
    keep: async (c, o, field, said) => {
      const x = (await held(d, c, o))[field];
      if (!x || said === x.value) return { ok: true };
      const order = await d.book.order(c, o);
      if (order && order.state === "paid") {
        return { ok: false, message: PAID };
      }
      const why = await x.change(said);
      return why === null ? { ok: true } : { ok: false, message: why };
    },
  };
}

/** The port over the host's own database, for the app. */
export function hostStartForms(db: SqlRunner, now: () => string,
  book: Deps["book"]) {
  return startFormPort({ records: pgRecords(db, now),
    ads: adsFormStore(db, now), book });
}
