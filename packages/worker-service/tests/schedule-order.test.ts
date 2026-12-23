import { CHOICES } from "../src/schedule-post-tiktok";
import { CHOICE } from "./tiktok-choice";
import { describe, expect, it } from "vitest";
import { queuedMessages } from "../src/client-messages";
import { ACCOUNTS, PLAN, piece, rig } from "./schedule-kit";

const SIGNED = { how: "client-signed-in" as const,
  at: "2026-12-20T09:00:00Z", fingerprint: "f1" };
const NOW = "2026-12-21T06:00:00Z";
const posts = (r: ReturnType<typeof rig>) =>
  r.fake.calls.filter((c) => c.url.includes("/posts"));
const said = async (r: ReturnType<typeof rig>) =>
  (await queuedMessages(r.records)).map((m) => m.key);

describe("the scheduling order, end to end on fakes", () => {
  it("approval to scheduled post to report", async () => {
    const r = rig({ pieces: [piece({ approval: SIGNED })] });
    r.fake.totals.set("2026-11-01", { posts: 0, reach: 600, impressions: 0,
      engagements: 0, clicks: 0, followers: 8 });
    const ran = await r.tick(NOW);
    expect(ran[0]!.state).not.toBe("retrying");
    expect(r.queue).toHaveLength(1);
    expect(posts(r)).toHaveLength(0); // nothing sent before the queue runs
    expect(await r.drain(NOW)).toEqual(["posted"]);
    const sent = posts(r)[0]!.body as { platforms: { accountId: string }[];
      scheduledFor: string };
    expect(sent.platforms[0]!.accountId).toBe("ig1");
    expect(Date.parse(sent.scheduledFor)).toBeGreaterThan(Date.parse(NOW));
    r.fake.totals.set("2026-12-01", { posts: 3, reach: 900, impressions: 0,
      engagements: 40, clicks: 2, followers: 10 });
    await r.tick("2027-01-03T06:00:00Z");
    expect(await said(r)).toContain("schedule/o1/report/2026-12-01");
    const rep = (await queuedMessages(r.records)).find((m) =>
      m.key.endsWith("report/2026-12-01"))!;
    expect(rep.en).toContain("reach changed by 50 per cent");
    expect(rep.ar).toContain("50 بالمئة");
    expect(rep.ar).not.toMatch(/\b(?:to|per|cent|reach)\b/i);
  });
  it("posting twice sends one post (one key)", async () => {
    const r = rig({ pieces: [piece({ approval: SIGNED })] });
    await r.tick(NOW);
    await r.drain(NOW);
    await r.tick(NOW);
    await r.drain(NOW);
    expect(r.fake.posts.size).toBe(1);
  });
  it("waits for the client's accounts and asks once, with a link",
    async () => {
      const r = rig({ accounts: [] });
      const ran = await r.tick(NOW);
      expect(ran[0]!.state).toBe("waiting-client");
      await r.tick(NOW);
      const m = (await queuedMessages(r.records)).filter((x) =>
        x.key.includes("/link/"));
      expect(m).toHaveLength(1);
      expect(m[0]!.en).toContain("https://link.example/instagram");
      expect(r.queue).toHaveLength(0);
    });
  it("planted: an account of the agency in the profile stops the order",
    async () => {
      const r = rig({ accounts: [{ accountId: "ours1", platform:
        "instagram", username: "us", profileId: "p1", ads: false }] });
      for (let i = 0; i < 3; i++) await r.tick(NOW);
      expect(r.queue).toHaveLength(0);
      expect(posts(r)).toHaveLength(0);
      const s = await r.records.get<{ held: Record<string, string[]> }>(
        "schedule-order", "demo-bakery/o1");
      expect(s!.held.link![0]).toMatch(/not the client's/);
    });
  it("planted: nothing posts before payment", async () => {
    const r = rig({ pieces: [piece({ approval: SIGNED })], pay: false });
    await r.tick(NOW);
    expect(r.queue).toHaveLength(0);
    expect(await said(r)).toContain("schedule/o1/pay");
  });
});

describe("approval is the content order's, never scheduling's", () => {
  it("planted: an unapproved piece is not queued, however long", async () => {
    const r = rig({ pieces: [piece()] });
    await r.tick("2026-12-30T08:00:00Z");
    expect(r.queue).toHaveLength(0);
    expect((await said(r)).filter((k) => k.includes("remind"))).toEqual([]);
    const s = await r.records.get<{ approvals: object }>(
      "schedule-order", "demo-bakery/o1");
    expect(s!.approvals).toEqual({});
  });
  it("posts once the content order shows it approved", async () => {
    const r = rig({ pieces: [piece()] });
    await r.tick("2026-12-22T09:00:00Z");
    r.state.pieces = [piece({ approval: { how: "silence",
      at: "2026-12-22T08:01:00Z", fingerprint: "f1" } })];
    await r.tick("2026-12-22T09:05:00Z");
    expect(r.queue).toHaveLength(1);
  });
  it("planted: a change asked for before approval does not hold the "
    + "revised post", async () => {
    const r = rig({ pieces: [piece()] });
    await r.tick("2026-12-20T09:00:00Z");
    r.state.pieces = [piece({ fingerprint: "f2",
      shownAt: "2026-12-21T09:00:00Z", approval: { ...SIGNED,
        fingerprint: "f2" } })];
    await r.tick("2026-12-21T10:00:00Z");
    expect(r.queue).toHaveLength(1);
    await r.drain("2026-12-21T10:00:00Z");
    expect(posts(r)).toHaveLength(1);
  });
  it("planted: a file changed after approval is refused at send time",
    async () => {
      const r = rig({ pieces: [piece({ approval: SIGNED })] });
      await r.tick(NOW);
      r.state.pieces = [piece({ approval: SIGNED, fingerprint: "f2" })];
      await expect(r.drain(NOW)).rejects.toThrow(/file-changed/);
      expect(posts(r)).toHaveLength(0);
    });
});

describe("a campaign is the client's money", () => {
  const OK = { campaignId: "c1", adAccountId: "ad1", dailyAed: 50,
    totalAed: 200, by: "Mariam", at: NOW,
    how: "client-signed-in" as const };
  const base = () => rig({ pieces: [piece({ approval: SIGNED })] });
  const afterPost = async (r: ReturnType<typeof rig>) => {
    await r.tick(NOW);
    await r.drain(NOW);
  };
  it("proposes nothing until a post has gone out", async () => {
    const r = base();
    await r.tick(NOW);
    expect(await said(r)).not.toContain("schedule/o1/campaign-ask/c1");
  });
  it("asks the client and starts nothing without approval", async () => {
    const r = base();
    await afterPost(r);
    await r.tick(NOW);
    expect(r.fake.campaigns.size).toBe(0);
    expect(await said(r)).toContain("schedule/o1/campaign-ask/c1");
  });
  it("planted: silence is refused as a budget approval", async () => {
    const r = base();
    await afterPost(r);
    r.state.approval = { ...OK, how: "silence" };
    await r.tick(NOW);
    expect(r.fake.campaigns.size).toBe(0);
  });
  it("planted: a plan above the approved money is refused", async () => {
    const r = base();
    await afterPost(r);
    r.state.approval = { ...OK, totalAed: 100 };
    await r.tick(NOW);
    expect(r.fake.campaigns.size).toBe(0);
  });
  it("starts as approved, warns at 80 per cent, pauses at the total",
    async () => {
      const r = base();
      await afterPost(r);
      r.state.approval = OK;
      await r.tick(NOW);
      expect(r.fake.campaigns.size).toBe(1);
      const c = r.fake.campaigns.get("camp-1")!;
      c.spent = 170;
      await r.tick(NOW);
      expect(await said(r)).toContain(
        "schedule/o1/campaign-warn/c1");
      c.spent = 200;
      await r.tick(NOW);
      expect(c.paused).toBe(true);
      expect(PLAN.dailyAed * PLAN.days).toBe(OK.totalAed);
    });
  const pausedOn = (r: ReturnType<typeof rig>) => r.fake.calls
    .filter((c) => c.url.endsWith("/campaigns/status-changes"))
    .map((c) => (c.body as { campaigns: { platform: string }[] })
      .campaigns[0]!.platform);
  for (const [slug, want] of [["tiktokads", "tiktok"],
    ["googleads", "google"], ["metaads", "facebook"]] as const) {
    it(`pauses a ${want} boost on ${want}, the platform kept at launch`,
      async () => {
        const accounts = [ACCOUNTS[0]!, { ...ACCOUNTS[1]!, platform: slug }];
        const r = rig({ accounts, pieces: [piece({ approval: SIGNED })] });
        await afterPost(r);
        r.state.approval = OK;
        await r.tick(NOW);
        const k = (await r.records.list<{ campaign?: { platform?: string } }>(
          "schedule-order"))[0]!.value;
        expect(k.campaign?.platform).toBe(want);
        r.fake.campaigns.get("camp-1")!.spent = 200;
        await r.tick(NOW);
        expect(pausedOn(r)).toEqual([want]);
        expect(r.fake.campaigns.get("camp-1")!.paused).toBe(true);
      });
  }
  it("a campaign on a platform the service cannot pause is not started",
    async () => {
      const accounts = [ACCOUNTS[0]!, { ...ACCOUNTS[1]!,
        platform: "bluesky" }];
      const r = rig({ accounts, pieces: [piece({ approval: SIGNED })] });
      await afterPost(r);
      r.state.approval = OK;
      await r.tick(NOW);
      expect(r.fake.campaigns.size).toBe(0);
    });
  it("planted: nothing is spent when the spend rule says no", async () => {
    const r = base();
    await afterPost(r);
    r.state.pay = false;
    r.state.approval = OK;
    await r.tick(NOW);
    expect(r.fake.campaigns.size).toBe(0);
    r.state.pay = true;
    await r.tick(NOW);
    expect(r.fake.campaigns.size).toBe(1);
  });
});

describe("faults found on review, each planted", () => {
  it("keeps a long error whole for the team", async () => {
    const long = `the store failed ${"and ".repeat(80)}at-the-end`;
    const bad = () => Promise.reject(new Error(long));
    for (const port of ["config", "content"] as const) {
      const r = rig();
      r.ports[port] = bad;
      const [ran] = await r.tick(NOW);
      const why = port === "config"
        ? (await r.records.get<{ why: string }>("schedule-config-fault",
          "demo-bakery/o1"))?.why
        : ran?.why;
      expect(why, port).toBe(long);
    }
  });
  it("a refused send goes back as a new attempt, not as sent", async () => {
    const r = rig({ pieces: [piece({ approval: SIGNED })] });
    await r.tick(NOW);
    r.state.pieces = [piece({ approval: SIGNED, fingerprint: "f2" })];
    await expect(r.drain(NOW)).rejects.toThrow(/file-changed/);
    r.state.pieces = [piece({ approval: SIGNED })];
    await r.tick(NOW);
    expect(r.queue).toHaveLength(1);
    expect(r.queue[0]!.uniqueKey).toMatch(/:1$/);
    expect(await r.drain(NOW)).toEqual(["posted"]);
  });
  it("a send never overwrites the order's own record", async () => {
    const r = rig({ pieces: [piece({ approval: SIGNED })] });
    await r.tick(NOW);
    const before = JSON.stringify(await r.records.get("schedule-order",
      "demo-bakery/o1"));
    await r.drain(NOW);
    expect(JSON.stringify(await r.records.get("schedule-order",
      "demo-bakery/o1"))).toBe(before);
    await r.tick(NOW);
    const s = await r.records.get<{ sent: Record<string, { postId?: string }>
    }>("schedule-order", "demo-bakery/o1");
    expect(s!.sent.s1!.postId).toBe("post-1");
  });
  it("asks for the links once, not at every tick", async () => {
    const r = rig({ accounts: [] });
    let n = 0;
    const was = r.ports.connectUrl;
    r.ports.connectUrl = async (c, o, p) => { n++; return was(c, o, p); };
    await r.tick(NOW);
    await r.tick(NOW);
    await r.tick(NOW);
    expect(n).toBe(1);
  });
  it("an unpaid campaign waits and tells the client, it does not fail",
    async () => {
      const r = rig({ pieces: [piece({ approval: SIGNED })] });
      await r.tick(NOW);
      await r.drain(NOW);
      await r.tick(NOW);
      r.state.pay = false;
      r.state.approval = { campaignId: "c1", adAccountId: "ad1",
        dailyAed: 50, totalAed: 200, by: "M", at: NOW,
        how: "client-signed-in" };
      const ran = await r.tick(NOW);
      expect(ran[0]!.state).toBe("waiting-client");
      expect(r.fake.campaigns.size).toBe(0);
    });
});

describe("the report of a period the client chose", () => {
  const rep = (r: ReturnType<typeof rig>) => said(r).then((k) =>
    k.filter((x) => x.includes("/report/")));
  it("waits 48 hours after the last day, and is made once", async () => {
    const r = rig({ pieces: [piece({ approval: SIGNED })] });
    await r.tick(NOW);
    await r.tick("2027-01-01T19:00:00Z"); // 47 hours after Gulf midnight
    expect(await rep(r)).toEqual([]);
    await r.tick("2027-01-01T20:00:00Z"); // 48 hours
    await r.tick("2027-01-05T20:00:00Z");
    expect(await rep(r)).toEqual(["schedule/o1/report/2026-12-01"]);
  });
  it("a period of other length ends on its own day", async () => {
    const r = rig({ pieces: [piece({ approval: SIGNED })],
      cfg: { periodDays: 10 } });
    await r.tick("2026-12-05T06:00:00Z");
    await r.tick("2026-12-12T19:59:00Z");
    expect(await rep(r)).toEqual([]);
    await r.tick("2026-12-12T20:00:00Z");
    expect(await rep(r)).toHaveLength(1);
  });
});

describe("every platform the rivals list, on the client's own accounts",
  () => {
    const NAMES: [string, string][] = [["instagram", "instagram"],
      ["facebook", "facebook"], ["tiktok", "tiktok"],
      ["linkedin", "linkedin"], ["youtube", "youtube"],
      ["pinterest", "pinterest"], ["x", "twitter"],
      ["google-business-profile", "googlebusiness"]];
    it("posts one piece to each, by Zernio's own name, never to ours",
      async () => {
        const accounts = NAMES.map(([, z], i) => ({ accountId: `a${i}`,
          platform: z, username: "bakery", profileId: "p1", ads: false }));
        const pieces = NAMES.map(([m], i) => piece({ id: `s${i}`,
          platform: m as never, approval: SIGNED, ...(m === "youtube" ? {
            media: [{ name: "a.mp4", contentType: "video/mp4",
              bytes: new Uint8Array(8) }] } : {}) }));
        const r = rig({ accounts, pieces, cfg: { platforms:
          NAMES.map(([m]) => m), campaign: false } });
        for (const x of pieces.filter((y) => y.platform === "tiktok")) {
          await r.records.put(CHOICES,
            `demo-bakery/o1/${x.id}/${x.fingerprint}`, CHOICE);
        }
        await r.tick(NOW);
        expect(await r.drain(NOW)).toEqual(NAMES.map(() => "posted"));
        const sent = posts(r).filter((c) => !c.url.endsWith("/validations"))
          .map((c) => (c.body as { platforms: {
          platform: string; accountId: string }[] }).platforms[0]!);
        expect(sent.map((s) => s.platform).sort()).toEqual(
          NAMES.map(([, z]) => z).sort());
        expect(sent.every((s) => s.accountId.startsWith("a"))).toBe(true);
      });
  });
