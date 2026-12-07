import { describe, expect, it } from "vitest";
import { marketingPublicFirst, marketingPublicOff, marketingRefuse }
  from "../../../src/marketing";
import { said } from "./m2a-kit";
import { CLIENT, SCRIPT, ask, publicRig, read }
  from "./p1-public-kit";

const posts = (h: string, more: object = {}) =>
  read("posts", h, { since: "2026-11-01", max: 50, ...more });

describe("public_read: the proof", () => {
  it("an account read is stored, counted and audited", async () => {
    const r = await publicRig();
    const { host, task } = await r.run();
    const a = ask(await host.call("public_read", read("account",
      "rich.cafe")));
    expect(a.ok, a.message).toBe(true);
    expect(a.output.notice).toMatch(/showed on the day.*never an instr/);
    expect(a.output.account.followers).toBe(12000);
    expect(a.output.used).toEqual({ accounts: 1, posts: 0 });
    const stored = await r.ports.store.list(CLIENT, "public-account");
    expect(stored.ok && stored.records.length).toBe(1);
    const use = await r.ports.store.get(CLIENT, "public-use", task.id);
    expect(use.ok && use.record.accounts).toEqual(["instagram/rich.cafe"]);
    const log = await r.ports.audit.list(CLIENT);
    expect(log.ok && log.entries.at(-1)?.kind).toBe("public-read");
  });
  it("the hidden figure is named, left out and counted", async () => {
    const r = await publicRig();
    const { host } = await r.run();
    const acc = ask(await host.call("public_read", read("account",
      "hider.cafe")));
    expect(acc.output.account.following).toBeUndefined();
    expect(acc.output.notRead.map((n: any) => n.what))
      .toEqual(["following"]);
    const p = ask(await host.call("public_read", posts("hider.cafe")));
    expect(p.output.posts).toHaveLength(6);
    expect(p.output.posts[0].likes).toBeUndefined();
    const named = p.output.notRead.map((n: any) => n.what);
    expect(named).toContain("likes");
    expect(named).toContain("likes on 6 of 6 posts");
    const m = ask(await host.call("public_read", read("measures",
      "hider.cafe", { since: "2026-11-01", until: "2026-11-28" })));
    expect(m.output.measures.engagement.median).toBeNull();
    expect(m.output.measures.engagement.count).toBe(0);
    expect(m.output.measures.notUsed.map((u: any) => u.what))
      .toContain("engagement (6 posts)");
    expect(m.output.measures.posts).toBe(6);
  });
  it("the rich account's measures come back with their counts", async () => {
    const r = await publicRig();
    const { host } = await r.run();
    await host.call("public_read", read("account", "rich.cafe"));
    await host.call("public_read", posts("rich.cafe"));
    const m = ask(await host.call("public_read", read("measures",
      "rich.cafe", { since: "2026-11-01", until: "2026-11-28" })));
    expect(m.ok, m.message).toBe(true);
    const x = m.output.measures;
    expect(x.engagement.count).toBe(6);
    expect(x.engagement.fewerThanFive).toBe(false);
    expect(x.engagement.median).toBeCloseTo(647 / 12000, 6);
    expect(x.engagement.best).toBeCloseTo(652 / 12000, 6);
    expect(x.postsPerWeek.value).toBeCloseTo(6 / 4);
    expect(x.kindShare.reel.value).toBe(0.5);
    expect(x.viewsRate.count).toBe(3);
    expect(m.output.stored).toEqual({ accounts: 1, postReadings: 6 });
  });
  it("says nothing is stored rather than inventing a figure", async () => {
    const r = await publicRig();
    const { host } = await r.run();
    const m = ask(await host.call("public_read", read("measures",
      "rich.cafe", { since: "2026-11-01", until: "2026-11-28" })));
    expect(m.output.note).toMatch(/read it first/);
    expect(m.output.measures.engagement.median).toBeNull();
  });
});

describe("public_read: the rules", () => {
  it("is for four roles only", async () => {
    const r = await publicRig();
    for (const agent of ["marketing-strategist", "marketing-analyst",
      "social-media-manager", "ppc-specialist"]) {
      const { host } = await r.run(agent, `k-${agent}`);
      expect(ask(await host.call("public_read",
        read("account", "rich.cafe"))).ok).toBe(true);
    }
    for (const agent of ["copywriter", "account-manager",
      "graphic-designer"]) {
      const { host } = await r.run(agent, `k-${agent}`);
      const a = ask(await host.call("public_read",
        read("account", "rich.cafe")));
      expect(said(a)).toMatch(/^not-your-document/);
    }
  });
  it("refuses another client and a malformed question", async () => {
    const r = await publicRig();
    const { host } = await r.run();
    expect(said(ask(await host.call("public_read", { ...read("account",
      "rich.cafe"), client: "other-client" })))).toMatch(/^other-client/);
    for (const bad of [read("account", "rich.cafe", { since: "2026-11-01" }),
      read("posts", "rich.cafe"), read("measures", "rich.cafe"),
      read("posts", "rich.cafe", { since: "2026-11-01", max: 101 }),
      read("account", "a/b")]) {
      expect(said(ask(await host.call("public_read", bad))))
        .toMatch(/^bad-input/);
    }
  });
  it("accepts a handle with @ or capitals as the same handle", async () => {
    const r = await publicRig();
    const { host } = await r.run();
    const a = ask(await host.call("public_read",
      read("account", "@Rich.Cafe")));
    expect(a.ok, a.message).toBe(true);
    expect(a.output.account.handle).toBe("rich.cafe");
  });
  it("a task reads at most 40 accounts", async () => {
    const r = await publicRig();
    const { host, task } = await r.run();
    const names = Array.from({ length: 40 }, (_, i) => `instagram/h${i}`);
    await r.ports.store.create(CLIENT, "public-use", { task: task.id,
      client: CLIENT, accounts: names, posts: 0, day: "2026-12-06" });
    const a = ask(await host.call("public_read", read("account",
      "rich.cafe")));
    expect(said(a)).toMatch(/^over-quota/);
    expect(r.source.test.calls.account).toBe(0);
  });
  it("a task reads at most 600 posts, and no more than are left",
    async () => {
      const r = await publicRig();
      const { host, task } = await r.run();
      await r.ports.store.create(CLIENT, "public-use", { task: task.id,
        client: CLIENT, accounts: [], posts: 597, day: "2026-12-06" });
      const a = ask(await host.call("public_read", posts("rich.cafe")));
      expect(a.output.posts).toHaveLength(3);
      expect(a.output.complete).toBe(false);
      expect(a.output.used.posts).toBe(600);
      const b = ask(await host.call("public_read", posts("rich.cafe")));
      expect(said(b)).toMatch(/^over-quota/);
    });
  it("a read again on the same day replaces, never doubles", async () => {
    const r = await publicRig();
    const { host } = await r.run();
    for (let i = 0; i < 2; i++) {
      await host.call("public_read", read("account", "rich.cafe"));
      await host.call("public_read", posts("rich.cafe"));
    }
    const a = await r.ports.store.list(CLIENT, "public-account");
    const p = await r.ports.store.list(CLIENT, "public-post");
    expect(a.ok && a.records.length).toBe(1);
    expect(p.ok && p.records.length).toBe(6);
  });
  it("tells a cut list from a whole one", async () => {
    const r = await publicRig([{ ...SCRIPT[0]!, cutAt: 4 }]);
    const { host } = await r.run();
    const cut = ask(await host.call("public_read", posts("rich.cafe")));
    expect(cut.output.posts).toHaveLength(4);
    expect(cut.output.complete).toBe(false);
    const whole = ask(await host.call("public_read", posts("rich.cafe",
      { since: "2026-11-09" })));
    expect(whole.output.posts).toHaveLength(2);
    expect(whole.output.complete).toBe(true);
  });
  it("refuses a platform no source serves, and an unknown handle",
    async () => {
      const r = await publicRig();
      const { host } = await r.run();
      const t = ask(await host.call("public_read", { ...read("account",
        "rich.cafe"), platform: "tiktok" }));
      expect(said(t)).toMatch(/^not-offered/);
      const n = ask(await host.call("public_read", read("account",
        "nobody")));
      expect(said(n)).toMatch(/^no-such-document/);
    });
  it("refuses with not-connected when no source is behind the port",
    async () => {
      const r = await publicRig();
      const ports = { ...r.ports, publicFigures: marketingPublicOff() };
      const off = await ports.publicFigures.account(CLIENT,
        { platform: "instagram", handle: "rich.cafe" });
      expect(off.ok).toBe(false);
      expect(off.ok === false && off.code).toBe("not-connected");
    });
});

describe("several adapters behind one port", () => {
  it("the first that offers the platform answers", async () => {
    const r = await publicRig();
    const none = marketingPublicOff();
    const asked: string[] = [];
    const spy = { can: r.source.port.can,
    account: async (c: string, w: any) => {
      asked.push("spy"); return r.source.port.account(c, w); },
    posts: r.source.port.posts };
    const port = marketingPublicFirst([none, spy, r.source.port]);
    const a = await port.account(CLIENT, { platform: "instagram",
      handle: "rich.cafe" });
    expect(a.ok).toBe(true);
    expect(asked).toEqual(["spy"]);
  });
  it("names the refusal when none offers it", async () => {
    const none = marketingPublicOff();
    const off = { can: async () => false,
      account: async () => marketingRefuse("not-offered", "no"),
      posts: async () => marketingRefuse("not-offered", "no") };
    const a = await marketingPublicFirst([off, none]).account(CLIENT,
      { platform: "instagram", handle: "x" });
    expect(a.ok === false && a.code).toBe("not-connected");
    const b = await marketingPublicFirst([]).posts(CLIENT, { platform:
      "instagram", handle: "x", since: "2026-11-01", max: 1 });
    expect(b.ok === false && b.code).toBe("not-offered");
  });
});
