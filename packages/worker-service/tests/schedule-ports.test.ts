import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  fakeZernio, type Http, type LinkedAccount,
} from "@payroll/marketing-connect-zernio";
import { memoryRecords } from "../src/records";
import { clientRecords } from "./client-records";
import { CHOICES } from "../src/schedule-post-tiktok";
import { CHOICE } from "./tiktok-choice";
import { SERVICE_DEFAULTS } from "../src/settings";
import {
  approveCampaign, ORDERS, schedulePorts, type ScheduleDoors,
  type ScheduleOrderRecord,
} from "../src/schedule-ports";
import { postHandler } from "../src/schedule-post-handler";
import { scheduleOrderJobs } from "../src/schedule-order";
import type { SocialRecord } from "../src/social-order-types";
import { spendGates } from "../src/spend-gate";
import { agreed } from "./agreed-kit";
import { ACCOUNTS } from "./schedule-kit";
import { addClient, movingClock, open } from "./kit";

const NOW = "2026-12-21T06:00:00Z";
const REC: ScheduleOrderRecord = { profileId: "p1",
  campaign: true, periodStart: "2026-12-01",
  periodDays: 30, contentOrder: "s1", campaignBudget: { dailyAed: 50,
    days: 4, sendsTo: "https://bakery.example/menu", objective:
    "engagement" } };
const piece = (id: string, o: Record<string, unknown> = {}) => ({ id,
  kind: "post", platform: "instagram", day: "2026-12-23", caption: {
    en: "Fresh bread", ar: "خبز طازج" }, files: [`${id}.png`],
  standIn: false, status: "waiting", stage: "first", reminded: false,
  revised: false, shownAt: "2026-12-20T08:00:00Z", ...o });

function setup(o: { live?: boolean; key?: string | undefined; pay?: boolean;
  pieces?: unknown[]; regulated?: boolean;
  more?: LinkedAccount[]; platforms?: string[];
  files?: ScheduleDoors["files"] | null; noForm?: boolean } = {}) {
  const records = memoryRecords();
  const fake = fakeZernio([...ACCOUNTS, ...(o.more ?? [])]);
  const seen: { auth: string; method: string }[] = [];
  const http: Http = async (r) => { seen.push({ auth:
    r.headers.authorization ?? "", method: r.method }); return fake.http(r); };
  const queue: { uniqueKey?: string | undefined }[] = [];
  const d: ScheduleDoors = { records, http, now: () => NOW,
    ports: agreed("s1"),
    settings: { agencyAccountIds: ["ours1"], zernio: { keySecret: "zernio-key",
      redirectUrl: "https://app.example/linked", live: o.live ?? true } },
    secrets: { get: async (n) => n === "zernio-key"
      ? ("key" in o ? o.key : "sekret-123") : undefined },
    ...(o.files === null ? {} : { files: o.files ?? { read: async () =>
      new Uint8Array(8).fill(3) } }),
    socialFacts: async () => ({ regulated: o.regulated ?? false }),
    maySpend: async () => o.pay === false ? { ok: false, reason: "unpaid" }
      : { ok: true },
    enqueue: async (u) => { queue.push(u); } };
  const seed = async () => {
    await records.put(ORDERS, "demo-bakery/o1", REC);
    if (!o.noForm) await records.put("social-form", "demo-bakery/s1", {
      platforms: (o.platforms ?? ["instagram"]).map((x) => ({
        platform: x, handle: "" })), goal: "g", package: 1, answers: {} });
    await records.put("social-order", "demo-bakery/s1", { step: "x",
      since: NOW, pieces: o.pieces ?? [piece("a", { status: "approved",
        approvedBy: "client" })] } as unknown as SocialRecord);
    // the client's own TikTok choices, saved for each post
    const tt = ((o.pieces ?? []) as { id: string; platform?: string }[])
      .filter((x) => x.platform === "tiktok");
    if (!tt.length) return;
    const shown = await (await schedulePorts(d)).content("demo-bakery", "o1");
    for (const x of tt) await records.put(CHOICES, `demo-bakery/o1/${x.id}/${
      shown.find((c) => c.id === x.id)!.fingerprint}`, CHOICE);
  };
  return { d, records, fake, seen, queue, seed };
}

describe("the real doors, over fakes", () => {
  it("reads the order, its config and the social order's pieces",
    async () => {
      const t = setup({ pieces: [piece("a", { status: "approved",
        approvedBy: "client" }), piece("b"), piece("c", { status: "held",
        shownAt: undefined }), piece("d", { platform: "tumblr" })] });
      await t.seed();
      const p = await schedulePorts(t.d);
      expect(await p.orders("demo-bakery")).toEqual(["o1"]);
      expect(await p.orders("other-co")).toEqual([]);
      const cfg = await p.config("demo-bakery", "o1");
      expect(cfg.agencyAccountIds).toEqual(["ours1"]);
      expect(cfg.silenceHours).toBe(48); // the default (two days)
      const c = await p.content("demo-bakery", "o1");
      expect(c.map((x) => x.id)).toEqual(["a", "b"]); // held, unknown out
      expect(c[0]!.approval?.how).toBe("client-signed-in");
      expect(c[1]!.approval).toBeUndefined();
      expect(c[0]!.caption).toContain("خبز طازج");
      expect(c[0]!.fingerprint).toMatch(/^[0-9a-f]{32}$/);
    });
  it("planted: silence approval of the social order is carried as silence",
    async () => {
      const t = setup({ pieces: [piece("a", { status: "approved",
        approvedBy: "silence" })], regulated: true });
      await t.seed();
      const c = await (await schedulePorts(t.d)).content("demo-bakery", "o1");
      expect(c[0]!.approval?.how).toBe("silence");
      expect(c[0]!.regulated).toBe(true); // the gate then refuses it
    });
  it("the key comes from the secret the config names, never the code",
    async () => {
      const t = setup();
      await t.seed();
      const p = await schedulePorts(t.d);
      await p.zernio.accounts("p1");
      expect(t.seen[0]!.auth).toBe("Bearer sekret-123");
      await expect(schedulePorts(setup({ key: undefined }).d))
        .rejects.toThrow(/zernio-key is not stored/);
    });
  it("planted: while live is off nothing that posts or spends is sent",
    async () => {
      const t = setup({ live: false });
      await t.seed();
      const p = await schedulePorts(t.d);
      await expect(p.zernio.post({ content: "x", idempotencyKey: "k",
        platforms: [{ platform: "instagram", accountId: "ig1" }],
        mediaItems: [{ type: "image", url: "https://cdn.test/a" }],
        scheduledFor: "2026-12-22T15:30:00Z",
        approval: { at: "2026-12-21T09:00:00Z" } })).rejects.toThrow(/live/);
      await expect(p.zernio.pauseCampaign("c", "facebook"))
        .rejects.toThrow(/live/);
      expect(t.seen.some((x) => x.method === "POST")).toBe(false);
      expect(await p.zernio.accounts("p1")).toHaveLength(2); // reading ok
    });
  it("maps the spend rule's answer", async () => {
    const t = setup({ pay: false });
    await t.seed();
    const p = await schedulePorts(t.d);
    expect(await p.maySpend("demo-bakery", "o1", "post")).toEqual({
      ok: false, reason: "unpaid" });
  });
});

describe("the spend rule is the run budget's", () => {
  it("an unpaid client's order is held by the real gate over a store",
    async () => {
      const c = movingClock("2026-12-07T06:00:00Z");
      const pilot = await open({ clock: c.clock });
      await addClient(pilot, "demo-bakery");
      const t = setup();
      await t.seed();
      const gate = spendGates(pilot.ports.store, () => Date.parse(c.at()));
      const p = await schedulePorts({ ...t.d, maySpend: gate.unit });
      const m = await p.maySpend("demo-bakery", "o1", "post");
      expect(m.ok).toBe(false);
      expect(!m.ok && m.reason).toMatch(/payment/);
      await pilot.close();
    }, 60_000);
});

describe("the campaign's approval state on the order", () => {
  const A = { client: "demo-bakery", order: "o1", campaign: "o1-c1",
    by: "Mariam", signedInAs: "demo-bakery", at: NOW };
  const posted = ["post-1"];
  it("proposes once, only the client's signed-in tap approves it",
    async () => {
      const t = setup();
      await t.seed();
      const p = await schedulePorts(t.d);
      const linked = await p.zernio.accounts("p1");
      const plan = await p.proposeCampaign("demo-bakery", "o1", linked,
        posted);
      expect(plan).toMatchObject({ id: "o1-c1", adAccountId: "ad1",
        dailyAed: 50, days: 4 });
      expect(await p.proposeCampaign("demo-bakery", "o1", linked,
        ["post-9"])).toEqual(plan); // the same plan, not a new one
      expect(await p.campaignApproval("demo-bakery", "o1", "o1-c1"))
        .toBeUndefined();
      expect(await approveCampaign(t.records, { ...A, signedInAs: "x" }))
        .toMatchObject({ ok: false });
      expect(await approveCampaign(t.records, { ...A, by: " " }))
        .toMatchObject({ ok: false });
      expect(await approveCampaign(t.records, { ...A, campaign: "zz" }))
        .toMatchObject({ ok: false });
      expect(await approveCampaign(t.records, A)).toEqual({ ok: true });
      expect(await approveCampaign(t.records, A)).toMatchObject({
        ok: false });
      expect(await p.campaignApproval("demo-bakery", "o1", "o1-c1"))
        .toMatchObject({ how: "client-signed-in", totalAed: 200,
          adAccountId: "ad1" });
    });
  it("no budget on the order, no proposal", async () => {
    const t = setup();
    await t.seed();
    await t.records.put(ORDERS, "demo-bakery/o1", { ...REC,
      campaignBudget: undefined });
    const p = await schedulePorts(t.d);
    expect(await p.proposeCampaign("demo-bakery", "o1",
      await p.zernio.accounts("p1"), posted)).toBeUndefined();
  });
});

describe("the chain: social order to clock to handler to the account",
  () => {
    const ENV = (t: ReturnType<typeof setup>) => ({ records: t.records,
      settings: SERVICE_DEFAULTS, owner: "t", ports: {},
        host: { run: {}, ports: clientRecords().ports } } as never);
    it("an approved piece is scheduled on the client's own account, once",
      async () => {
        const t = setup();
        await t.seed();
        const p = await schedulePorts(t.d);
        const e = ENV(t);
        const ran = await scheduleOrderJobs(e, p, "demo-bakery", NOW);
        expect(ran[0]!.state).not.toBe("retrying");
        expect(t.queue).toHaveLength(1);
        const h = postHandler(e, p, () => NOW);
        const unit = { client: "demo-bakery", payload: (t.queue[0] as
          unknown as { payload: unknown }).payload } as never;
        expect(await h.run(unit, {} as never)).toMatchObject({ ok: true });
        expect(t.fake.posts.size).toBe(1);
        const sent = t.fake.calls.find((c) => c.url.includes("/posts"))!
          .body as { platforms: { accountId: string }[] };
        expect(sent.platforms[0]!.accountId).toBe("ig1");
        await h.run(unit, {} as never); // a second run: same key, one post
        expect(t.fake.posts.size).toBe(1);
      });
    it("planted: a piece the client never approved is not sent",
      async () => {
        const t = setup({ pieces: [piece("a")] });
        await t.seed();
        const p = await schedulePorts(t.d);
        await scheduleOrderJobs(ENV(t), p, "demo-bakery", NOW);
        expect(t.queue).toHaveLength(0);
        expect(t.fake.posts.size).toBe(0);
      });
    it("planted: the handler refuses what the gate refuses, no retry",
      async () => {
        const t = setup({ pieces: [piece("a", { status: "approved",
          approvedBy: "client" })] });
        await t.seed();
        const p = await schedulePorts(t.d);
        const e = ENV(t);
        await scheduleOrderJobs(e, p, "demo-bakery", NOW);
        // the social order's piece changes after approval
        await t.records.put("social-order", "demo-bakery/s1", { step: "x",
          since: NOW, pieces: [piece("a", { status: "approved",
            approvedBy: "client", caption: { en: "Other", ar: "آخر" } })] });
        const h = postHandler(e, p, () => NOW);
        const unit = { client: "demo-bakery", payload: (t.queue[0] as
          unknown as { payload: unknown }).payload } as never;
        const out = await h.run(unit, {} as never);
        expect(out).toMatchObject({ ok: false, retryable: false });
        expect(String((out as { cause: string }).cause)).toMatch(
          /file-changed/);
        expect(t.fake.posts.size).toBe(0);
      });
    it("an AI-made TikTok piece goes out with its label set", async () => {
      const t = setup({ platforms: ["instagram", "tiktok"], more: [{
        accountId: "tt1", platform: "tiktok", username: "bakery",
        profileId: "p1", ads: false }], pieces: [piece("a", { platform:
        "tiktok", status: "approved", approvedBy: "client" })] });
      await t.seed();
      const p = await schedulePorts(t.d);
      const e = ENV(t);
      await scheduleOrderJobs(e, p, "demo-bakery", NOW);
      expect(t.queue).toHaveLength(1);
      const unit = { client: "demo-bakery", payload: (t.queue[0] as
        unknown as { payload: unknown }).payload } as never;
      await postHandler(e, p, () => NOW).run(unit, {} as never);
      const sent = t.fake.calls.find((c) => c.url.includes("/posts"))!
        .body as { platforms: { platformOptions?: Record<string,
        unknown> }[] };
      // TikTok's own settings travel with it; the label is one more key
      expect(sent.platforms[0]!.platformOptions).toMatchObject({
        videoMadeWithAi: true, contentPreviewConfirmed: true });
    });
  });

describe("the files of a post (the media route)", () => {
  const ENV2 = (t: ReturnType<typeof setup>) => ({ records: t.records,
    settings: SERVICE_DEFAULTS, owner: "t", ports: {},
      host: { run: {}, ports: clientRecords().ports } } as never);
  const approved = (id: string, o: Record<string, unknown> = {}) =>
    piece(id, { status: "approved", approvedBy: "client", ...o });
  const run = async (t: ReturnType<typeof setup>, p: Awaited<ReturnType<
    typeof schedulePorts>>, at = NOW) => {
    const e = ENV2(t);
    await scheduleOrderJobs(e, p, "demo-bakery", at);
    const h = postHandler(e, p, () => at);
    const outs = [];
    for (const u of t.queue.splice(0)) outs.push(await h.run({ client:
      "demo-bakery", payload: (u as unknown as { payload: unknown })
        .payload } as never, {} as never));
    return outs;
  };
  it("uploads the bytes once, attaches them, names the upload in the "
    + "record", async () => {
    const t = setup({ pieces: [approved("a"), approved("b")] });
    await t.seed();
    const p = await schedulePorts(t.d);
    const outs = await run(t, p);
    expect(outs).toHaveLength(2);
    expect(t.fake.uploads.size).toBe(1); // the same bytes, one upload
    const posts = t.fake.calls.filter((c) => c.url.endsWith("/posts"))
      .map((c) => c.body as { mediaItems: { type: string; url: string }[] });
    expect(posts.every((b) => b.mediaItems[0]!.url
      === "https://cdn.fake/m1")).toBe(true);
    const rec = await t.records.get<{ uploads: { sha256: string }[] }>(
      "schedule-post", "demo-bakery/o1/a");
    expect(rec!.uploads[0]!.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect([...t.fake.uploads.values()][0]!.auth).toBeUndefined();
  });
  it("planted: bytes swapped after the piece was first seen are refused, "
    + "the name is the same", async () => {
    let bytes = new Uint8Array(8).fill(3);
    const t = setup({ pieces: [approved("a")], files: { read: async () =>
      bytes } });
    await t.seed();
    const p = await schedulePorts(t.d);
    const e = ENV2(t);
    await scheduleOrderJobs(e, p, "demo-bakery", NOW);
    bytes = new Uint8Array(8).fill(4);
    const out = await postHandler(e, p, () => NOW).run({ client:
      "demo-bakery", payload: (t.queue[0] as unknown as { payload:
      unknown }).payload } as never, {} as never);
    expect(out).toMatchObject({ ok: false });
    expect(String((out as { cause: string }).cause)).toMatch(
      /file-changed/);
    expect(t.fake.posts.size).toBe(0);
    expect(t.fake.uploads.size).toBe(0);
  });
  it("planted: files that cannot be read hold the piece, nothing queued",
    async () => {
      for (const files of [null, { read: async () => null }] as const) {
        const t = setup({ pieces: [approved("a")], files });
        await t.seed();
        const p = await schedulePorts(t.d);
        await run(t, p);
        const s = await t.records.get<{ held: Record<string, string[]> }>(
          "schedule-order", "demo-bakery/o1");
        expect(s!.held.a).toEqual(["media"]);
        expect(t.fake.posts.size).toBe(0);
      }
    });
  it("planted: a file over the platform's limit holds the piece", async () => {
    const t = setup({ pieces: [approved("a")], files: { read: async () =>
      new Uint8Array(9 * 1024 * 1024) } });
    await t.seed();
    await run(t, await schedulePorts(t.d));
    const s = await t.records.get<{ held: Record<string, string[]> }>(
      "schedule-order", "demo-bakery/o1");
    expect(s!.held.a).toEqual(["media"]);
  });
  const TT = { platforms: ["instagram", "tiktok"], more: [{ accountId: "tt1",
    platform: "tiktok", username: "b", profileId: "p1", ads: false }] };
  it("TikTok: creator-info, then a dry run, then the post with its "
    + "required settings", async () => {
    const t = setup({ ...TT, pieces: [approved("a", { platform: "tiktok",
      files: ["a.mp4"] })] });
    await t.seed();
    await run(t, await schedulePorts(t.d));
    const urls = t.fake.calls.map((c) => `${c.method} ${new URL(c.url)
      .pathname.replace(/^\/v\d+/, "")}`);
    const i = urls.indexOf("GET /accounts/tt1/publishing-limits");
    expect(i).toBeGreaterThan(-1);
    // v2: the dry run is POST /posts/validations, then POST /posts, the
    // settings inside the TikTok destination's platformOptions
    const posts = t.fake.calls.filter((c) => /\/posts(\/validations)?$/
      .test(c.url)).map((c) => ({ dry: c.url.endsWith("/validations"),
      ...(c.body as { platforms: { platform: string; platformOptions:
        Record<string, unknown> }[]; mediaItems: { type: string }[] }) }));
    expect(posts.map((b) => b.dry)).toEqual([true, false]);
    const tt = posts[1]!.platforms.find((d) => d.platform === "tiktok")!;
    expect(tt.platformOptions).toMatchObject({
      contentPreviewConfirmed: true, expressConsentGiven: true,
      privacyLevel: "PUBLIC_TO_EVERYONE", allowDuet: false });
    expect(posts[1]!.mediaItems[0]!.type).toBe("video");
    expect(t.fake.posts.size).toBe(1); // the dry run saved nothing
  });
  it("a film is sent from its path on disk, never read whole (4wj)",
    async () => {
      const dir = mkdtempSync(join(tmpdir(), "sched-"));
      const file = join(dir, "a.mp4");
      writeFileSync(file, new Uint8Array(4096).fill(5));
      const t = setup({ ...TT, files: { read: async () => {
        throw new Error("read whole"); },
      path: async (_c, _o, name) => name === "a.mp4" ? file : null },
      pieces: [approved("a", { platform: "tiktok", files: ["a.mp4"] })] });
      await t.seed();
      await run(t, await schedulePorts(t.d));
      const put = [...t.fake.uploads.values()][0]!;
      expect(put).toMatchObject({ type: "video/mp4", bytes: 4096 });
      expect(t.fake.posts.size).toBe(1);
    });
  // a made video's files are its film, its cover and what else is
  // handed over; a platform takes the film only
  it("a video posts its film, never its cover beside it", async () => {
    const t = setup({ files: { read: async () => new Uint8Array(64) },
      pieces: [approved("a", { kind: "reel", files: ["a.mp4", "a.png"],
        film: { file: "a.mp4" } })] });
    await t.seed();
    await run(t, await schedulePorts(t.d));
    const post = t.fake.calls.find((c) => c.method === "POST"
      && c.url.endsWith("/posts"))!.body as {
        mediaItems: { type: string }[] };
    expect(post.mediaItems.map((m) => m.type)).toEqual(["video"]);
  });
  it("planted: no public level, no TikTok post", async () => {
    const t = setup({ ...TT, pieces: [approved("a", { platform: "tiktok",
      files: ["a.mp4"] })] });
    await t.seed();
    const inner = t.d.http!;
    t.d.http = async (r) => r.url.includes("publishing-limits")
      ? { status: 200, body: { privacyLevels: ["SELF_ONLY"] } } : inner(r);
    const p = await schedulePorts(t.d);
    const e = ENV2(t);
    await scheduleOrderJobs(e, p, "demo-bakery", NOW);
    const out = await postHandler(e, p, () => NOW).run({ client:
      "demo-bakery", payload: (t.queue[0] as unknown as { payload:
      unknown }).payload } as never, {} as never);
    expect(String((out as { cause: string }).cause)).toMatch(
      /tiktok-settings/);
    expect(t.fake.posts.size).toBe(0);
  });
});


describe("the platforms are the client's own, from the form (4uk)", () => {
  const E3 = (t: ReturnType<typeof setup>) => ({ records: t.records,
    settings: SERVICE_DEFAULTS, owner: "t", ports: {},
      host: { run: {}, ports: clientRecords().ports } } as never);
  const approved = (id: string, o: Record<string, unknown> = {}) =>
    piece(id, { status: "approved", approvedBy: "client", ...o });
  it("takes the platforms and handles from the form, not a default",
    async () => {
      const t = setup({ pieces: [approved("a")] });
      await t.seed();
      await t.records.put("social-form", "demo-bakery/s1", { platforms: [
        { platform: "instagram", handle: "@Bakery" },
        { platform: "tiktok", handle: "bakery" }], goal: "g", package: 1,
      answers: {} });
      const cfg = await (await schedulePorts(t.d)).config("demo-bakery",
        "o1");
      expect(cfg.platforms).toEqual(["instagram", "tiktok"]);
      expect(cfg.handles).toEqual({ instagram: "bakery", tiktok: "bakery" });
    });
  it("with the account named by the handle, among several of a platform",
    async () => {
      const t = setup({ pieces: [approved("a")], more: [{ accountId: "ig9",
        platform: "instagram", username: "otherbrand", profileId: "p1",
        ads: false }] });
      await t.seed();
      await t.records.put("social-form", "demo-bakery/s1", { platforms: [
        { platform: "instagram", handle: "OtherBrand" }], goal: "g",
      package: 1, answers: {} });
      const p = await schedulePorts(t.d);
      await scheduleOrderJobs(E3(t), p, "demo-bakery", NOW);
      const u = t.queue[0] as unknown as { payload: { accountId: string } };
      expect(u.payload.accountId).toBe("ig9");
    });
  it("every piece is sent also as a Story, the account listed twice",
    async () => {
      const t = setup({ pieces: [approved("a")] });
      await t.seed();
      const p = await schedulePorts(t.d);
      const e = E3(t);
      await scheduleOrderJobs(e, p, "demo-bakery", NOW);
      const unit = { client: "demo-bakery", payload: (t.queue[0] as
        unknown as { payload: unknown }).payload } as never;
      await postHandler(e, p, () => NOW).run(unit, {} as never);
      const sent = t.fake.calls.find((c) => c.url.endsWith("/posts"))!
        .body as { platforms: { accountId: string; platformOptions?: {
        contentType?: string }; customContent?: string }[] };
      expect(sent.platforms.map((x) => [x.accountId,
        x.platformOptions?.contentType]))
        .toEqual([["ig1", undefined], ["ig1", "story"]]);
      expect(sent.platforms[1]!.customContent).toBeUndefined();
    });
});

describe("no social form on the order (4uk)", () => {
  it("planted: a paid order without a form is held, named, listed",
    async () => {
      const t = setup({ noForm: true });
      await t.seed();
      const e = { records: t.records, settings: SERVICE_DEFAULTS,
        owner: "t", ports: {}, host: { run: {}, ports: { notify: { put:
          async () => ({ ok: true }) }, store: { get: async () =>
            ({ ok: false }) } } } } as never;
      const p = await schedulePorts(t.d);
      const ran = await scheduleOrderJobs(e, p, "demo-bakery", NOW);
      expect(ran).toEqual([{ job: "schedule-order:o1", slot:
        "no social form on the order", state: "held" }]);
      expect(await t.records.get("schedule-hold", "demo-bakery/o1"))
        .toMatchObject({ why: "no social form on the order" });
      expect(t.queue).toEqual([]);
      expect(t.fake.calls.filter((c) => c.method !== "GET")).toEqual([]);
      expect(await t.records.get("schedule-order", "demo-bakery/o1"))
        .toBeUndefined();
    });
});

describe("a link is asked only for what the client said yes to", () => {
  const rewritten = async (t: ReturnType<typeof setup>) => {
    await t.seed();
    await t.records.put("social-form", "demo-bakery/s1", { platforms: [
      { platform: "instagram", handle: "" },
      { platform: "linkedin", handle: "" }], goal: "g", package: 1,
    answers: {} });
    return (await schedulePorts(t.d)).config("demo-bakery", "o1");
  };
  it("a form changed after the yes changes no link", async () => {
    const t = setup();
    t.d.ports = agreed("s1", { held: ["instagram"] });
    expect((await rewritten(t)).platforms).toEqual(["instagram"]);
  });
  it("an older order keeps its yes when the chat moved on", async () => {
    const t = setup();
    t.d.ports = agreed("s2", { held: ["linkedin"] });
    const newer = t.d.ports.store.get;
    const older = agreed("s1", { kept: ["instagram"] }).store.get;
    t.d.ports.store.get = ((c, k, key) => k === "signup-order"
      ? older(c, k, key) : newer(c, k, key)) as typeof newer;
    expect((await rewritten(t)).platforms).toEqual(["instagram"]);
  });
  it.each([{ state: "awaiting-payment" }, { yes: false }])(
    "no paid order or no yes (%o): no platform", async (o) => {
      const t = setup();
      t.d.ports = agreed("s1", o);
      expect((await rewritten(t)).platforms).toEqual([]);
    });
});
