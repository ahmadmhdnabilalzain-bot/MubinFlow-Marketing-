// The five leaders in figures: a figure rests on a stored reading or is
// refused; the win plan is never shown to a client.
import { describe, expect, it } from "vitest";
import {
  marketingFlagger, marketingScriptedClassifier, marketingTaskId,
  marketingTodoOf,
} from "../../../src/marketing";
import { marketingToolHost }
  from "./pointed-host";
import type { MarketingStep } from "@payroll/engine/marketing";
import { PERIOD, said, submission } from "./m2a-kit";
import { CLIENT, ask, publicRig, read } from "./p1-public-kit";
import { fileInputs } from "./inputs-kit";

type Rig = Awaited<ReturnType<typeof publicRig>>;

async function as(r: Rig, agent: string, artifact: string) {
  const flagger = marketingFlagger({ ...r.ports,
    classifier: marketingScriptedClassifier(() => undefined) });
  const host = marketingToolHost(r.ports, flagger, {});
  const step = { kind: "start", artifact, version: 1, period: PERIOD,
    by: agent, key: `k-${agent}-${artifact}` } as MarketingStep;
  const now = await r.ports.clock.now();
  const task = { id: marketingTaskId(CLIENT, step), client: CLIENT,
    agent: agent as never, artifact: artifact as never, step: "start",
    version: 1, key: step.key, todo: marketingTodoOf(step), builtFrom: [],
    period: PERIOD, state: "running" as const,
    createdAt: now.ok ? now.instant : "2026-12-06T09:00:00.000Z" };
  await r.ports.store.create(CLIENT, "task", task);
  await fileInputs(r, artifact);
  return host.forRun({ client: CLIENT, agent: agent as never, task, step });
}

const SPAN = { since: "2026-11-01", until: "2026-12-06" };

/** Reads rich.cafe and answers the host's own measures of it. */
async function measured(r: Rig) {
  const h = await as(r, "marketing-strategist", "research-dossier");
  await h.call("public_read", read("account", "rich.cafe"));
  await h.call("public_read", read("posts", "rich.cafe",
    { since: SPAN.since, max: 50 }));
  const m = ask(await h.call("public_read", read("measures", "rich.cafe",
    SPAN)));
  return { h, m: m.output.measures };
}

const row = (m: any, more: object = {}) => ({ name: "Leader 1",
  reading: { platform: "instagram", handle: "rich.cafe", ...SPAN },
  followers: m.followers, postsPerWeek: m.postsPerWeek.value,
  byKind: Object.entries(m.postsPerWeekByKind).map(([kind, v]: any) =>
    ({ kind, perWeek: v.value })),
  engagementPercent: m.engagement.median * 100, best: [],
  siteOffers: { notKnown: "its site was not read" }, ...more });

const NOT_READ = "figures not read: no source connected";
const ITEM = "read the leaders' figures when a source is connected";
const FOUND = [{ name: "Leader 1", foundBy: "web",
  siteShows: "Its own page lists a roast date on each bag" }];

const dossier = (table: object[], more: object = {},
  items: object[] = []) => {
  const s = submission("research-dossier", 1, "draft");
  (s.document.body as any).competitors.leaders = { field: "cafe, "
    + "premium, Dubai", widened: "no", table, found: [], notRead: [],
  ...more };
  (s.document.envelope as any).openItems.push(...items);
  return s;
};
const wait = [{ item: ITEM, owner: "marketing-strategist" }];
const say = (...ps: string[]) => ps.map((platform) =>
  ({ platform, line: NOT_READ }));
/** The client is on Instagram and TikTok; the scripted source reads
 * Instagram only. */
const tiktok = { notRead: say("tiktok") };

/** The rig with a source that reads no account of the client now. */
async function noSource() {
  const r = await publicRig();
  r.ports = { ...r.ports, publicFigures: { ...r.ports.publicFigures,
    can: async () => false } };
  return r;
}

describe("the leaders in the research dossier", () => {
  it("refuses a figure that rests on no stored reading", async () => {
    const r = await publicRig();
    const h = await as(r, "marketing-strategist", "research-dossier");
    const m = { followers: 12000, postsPerWeek: { value: 1 },
      postsPerWeekByKind: {}, engagement: { median: 0.05 } };
    const a = ask(await h.call("artifact_submit",
      dossier([row(m)], tiktok, wait)));
    expect(said(a)).toMatch(/^not-ready: the figures of the leader/);
    expect(said(a)).toMatch(/rest on no stored reading/);
  });
  it("requires the table where a source can read the platform",
    async () => {
      const r = await publicRig();
      const h = await as(r, "marketing-strategist", "research-dossier");
      const a = ask(await h.call("artifact_submit", dossier([],
        { found: FOUND, ...tiktok }, wait)));
      expect(said(a)).toMatch(/^not-ready: a source can read instagram/);
    });
  it("takes the figures the host computed", async () => {
    const r = await publicRig();
    const { h, m } = await measured(r);
    const a = ask(await h.call("artifact_submit", dossier([row(m)],
      { found: FOUND, ...tiktok }, wait)));
    expect(a.ok, a.message).toBe(true);
  });
  it("where no source can read, takes the leaders found and the "
    + "line for the platform", async () => {
    const r = await noSource();
    const h = await as(r, "marketing-strategist", "research-dossier");
    const a = ask(await h.call("artifact_submit", dossier([],
      { found: FOUND, notRead: say("instagram", "tiktok") }, wait)));
    expect(a.ok, a.message).toBe(true);
  });
  it("where no source can read, asks for the line, and for the open "
    + "item that brings the strategist back", async () => {
    const r = await noSource();
    const h = await as(r, "marketing-strategist", "research-dossier");
    const a = ask(await h.call("artifact_submit", dossier([],
      { found: FOUND })));
    expect(said(a)).toMatch(/no source reads instagram now/);
    const b = ask(await h.call("artifact_submit", dossier([],
      { found: FOUND, notRead: say("instagram", "tiktok") })));
    expect(said(b)).toMatch(/the open items carry/);
    const c = ask(await h.call("artifact_submit", submission(
      "research-dossier", 1, "draft")));
    expect(said(c)).toMatch(/no source reads instagram now/);
  });
  it("refuses a figure that is not the host's", async () => {
    const r = await publicRig();
    const { h, m } = await measured(r);
    const a = ask(await h.call("artifact_submit", dossier([row(m,
      { postsPerWeek: m.postsPerWeek.value + 2 })], tiktok, wait)));
    expect(said(a)).toMatch(/posts a week is .* but the stored readings/);
    const b = ask(await h.call("artifact_submit", dossier([row(m,
      { followers: m.followers + 1 })], tiktok, wait)));
    expect(said(b)).toMatch(/followers is/);
    const c = ask(await h.call("artifact_submit", dossier([row(m,
      { best: [{ address: "https://www.instagram.com/p/nope/",
        what: "a piece that was never read" }] })], tiktok, wait)));
    expect(said(c)).toMatch(/not among the stored posts/);
  });
});

describe("the win plan is the agency's own", () => {
  it("is never released to a client", async () => {
    const r = await publicRig();
    const h = await as(r, "marketing-strategist", "research-dossier");
    const a = ask(await h.call("release_request", { client: CLIENT,
      action: "send-client-update", summary: "Send the win plan",
      ref: { artifact: "win-plan", version: 1 } }));
    expect(said(a)).toMatch(/^action-refused: the win plan is the agency/);
  });
});
