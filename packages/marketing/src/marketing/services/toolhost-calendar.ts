// What a content calendar owes to what was learned and to the targets:
// it cites the week's signed learning note, or says why not; and a post
// row's expected range is the one the targets state for its kind. A
// calendar that does neither is held at submit, with its reason.
import type { MarketingArtifactSubmitInput } from "@payroll/contract";
import {
  marketingCalendarCitesNote, marketingContentTypeIsKind,
  marketingIsoWeekOf, marketingPerPostRange,
} from "@payroll/engine/marketing";
import type { MarketingStore, MarketingStoreOps } from "../ports";
import { marketingAskOrder } from "./order-of";
import { marketingJudged } from "./piece-work";
import { marketingToolNo, type MarketingToolEnv } from "./toolhost-types";

type Slot = { id?: string; slot?: string; platform?: string };
type Row = { id?: string; contentType?: string;
  expected?: { low: number; high: number } };
type Body = { postSlots?: Slot[]; postContent?: Row[] };

/** The signed note of the latest week before the calendar's first slot,
 * if one exists: the week the calendar must answer to. */
async function noteBefore(tx: MarketingStoreOps, client: string,
  firstDay: string): Promise<string | undefined> {
  const week = marketingIsoWeekOf(firstDay);
  const l = await tx.list(client, "learning-note");
  const weeks = (l.ok ? l.records : []).map((r) => r.record.week)
    .filter((w) => w < week).sort();
  return weeks[weeks.length - 1];
}

async function targetsOf(tx: MarketingStoreOps, client: string,
  period: string) {
  const t = await tx.get(client, "targets", period);
  return t.ok ? t.record.workings ?? [] : [];
}

function rangeProblem(b: Body, workings: Awaited<ReturnType<
  typeof targetsOf>>): string | undefined {
  const slots = new Map((b.postSlots ?? []).map((s) => [s.id, s]));
  for (const r of b.postContent ?? []) {
    if (!r.expected) continue;
    const p = slots.get(r.id)?.platform;
    const want = p && r.contentType
      ? marketingPerPostRange(workings, p, r.contentType) : undefined;
    if (!want || want.low !== r.expected.low
      || want.high !== r.expected.high) {
      return `post ${r.id} states an expected range that the targets do `
        + `not state for a ${r.contentType} on ${p ?? "its platform"}: `
        + "take it from targets_project's rows or leave it out";
    }
  }
  return undefined;
}

/** The refusal for a calendar that ignores a signed learning note or
 * invents an expected range, or null. */
export async function marketingCalendarCheck(env: MarketingToolEnv,
  tx: MarketingStoreOps, i: MarketingArtifactSubmitInput) {
  if (i.document.envelope.artifact !== "content-calendar") return null;
  const b = i.document.body as Body;
  const { client, task } = env.run;
  const bad = rangeProblem(b, await targetsOf(tx, client, task.period));
  if (bad) return marketingToolNo("not-ready", `held: ${bad}`);
  const first = (b.postSlots ?? []).map((s) => String(s.slot ?? "")
    .slice(0, 10)).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort()[0];
  const week = first ? await noteBefore(tx, client, first) : undefined;
  if (week && !marketingCalendarCitesNote(i.document.body as never, week)) {
    return marketingToolNo("not-ready", `held: the signed learning note of `
      + `${week} is not cited. In calendarHeader.learningNote put `
      + `{ week: "${week}", applied, line }: what changed because of it, `
      + "or why nothing did (at least twenty characters)");
  }
  return null;
}

/** The range the latest signed or released calendar of the post's order
 * states for its kind and platform, from its rows, for the judge. Where
 * the order cannot be told none is taken, and one row asks. */
export async function marketingExpectedForPost(
  store: MarketingStore, client: string,
  post: { platform: string; kind: string; id?: string | undefined;
    jobNumber?: string | undefined }):
  Promise<{ low: number; high: number; basis: string } | undefined> {
  const l = await store.list(client, "document", (d) =>
    d.envelope.artifact === "content-calendar"
    && (d.envelope.status === "signed-off"
      || d.envelope.status === "released"));
  const subject = `order post ${post.id ?? post.platform}`;
  const got = await marketingJudged(store, client,
    l.ok ? l.records.map((r) => r.record) : [],
    post.jobNumber ? { jobNumber: post.jobNumber } : {}, subject);
  if (got.ask) {
    await marketingAskOrder(store, client, subject, got.ask,
      new Date().toISOString());
    return undefined;
  }
  // versions start again each period: the period decides first
  const docs = got.mine.sort((a, b) =>
    (b.period ?? "").localeCompare(a.period ?? "")
    || b.envelope.version - a.envelope.version);
  for (const d of docs) {
    const b = d.body as Body;
    const slots = new Map((b.postSlots ?? []).map((s) => [s.id, s]));
    for (const r of b.postContent ?? []) {
      const e = (r as { expected?: { low: number; high: number;
        basis: string } }).expected;
      if (e && r.contentType && slots.get(r.id)?.platform === post.platform
        && marketingContentTypeIsKind(r.contentType, post.kind)) return e;
    }
  }
  return undefined;
}
