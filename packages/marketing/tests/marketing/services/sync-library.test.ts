import { describe, expect, it } from "vitest";
import { fx, syncRig, uid, type SyncRig } from "./sync-kit";

const put = async (r: SyncRig, purpose: string, word: string,
  client = r.client) => {
  const x = await r.host.ports.files.put(client, { purpose: purpose as any,
    bytes: new TextEncoder().encode(word), extension: "mp4" }) as any;
  return x.ref as string;
};
const there = async (r: SyncRig, ref: string, client = r.client) =>
  ((await r.host.ports.files.read(client, ref)) as any).ok as boolean;
const day = (r: SyncRig, iso: string) => r.host.test.clock.set(iso);

/** A scheduled asset with real files and two posts, public or not. */
async function addAsset(r: SyncRig, n = 1, opts: { live?: boolean[];
  client?: string } = {}) {
  const client = opts.client ?? r.client;
  const live = opts.live ?? [true, true];
  const refs = { master: await put(r, "master", `m${n}`, client),
    preview: await put(r, "preview", `p${n}`, client),
    ig: await put(r, "media", `i${n}`, client),
    tt: await put(r, "media", `t${n}`, client) };
  const posts = ["instagram", "tiktok"].map((platform, i) => fx("post",
    client, { id: uid(n * 10 + i), platform, kind: "short-video",
      media: [refs.ig], state: live[i] ? "public" : "scheduled",
      dueAt: "2026-12-05T06:00:00Z",
      ...(live[i] ? { platformPostId: `pp-${n}-${i}` } : {}) }));
  for (const p of posts) {
    await r.host.ports.store.create(client, "post", p);
  }
  const base = fx("media-asset", client, { id: uid(n * 10 + 5),
    piece: uid(n * 10 + 6), job: uid(n * 10 + 7), master: refs.master,
    preview: { ...fx("media-asset").preview, file: refs.preview },
    usedIn: posts.map((p: any) => p.id), state: "scheduled" });
  base.destinations[0].file = refs.ig;
  base.destinations[1].file = refs.tt;
  const w = await r.host.ports.store.create(client, "media-asset", base);
  if (!w.ok) throw new Error(w.message);
  return { asset: base, refs, posts };
}
const stored = async (r: SyncRig, id: string, client = r.client) =>
  ((await r.host.ports.store.get(client, "media-asset", id)) as any).record;
const sweep = (r: SyncRig, more: object = {}) =>
  r.sync.sweepFiles({ client: r.client, ...more }) as Promise<any>;

describe("library: a piece published everywhere leaves it", () => {
  it("leaves the library, and its preview file is removed", async () => {
    const r = await syncRig();
    const { asset, refs } = await addAsset(r);
    const out = await sweep(r);
    expect(out.report).toMatchObject({ published: 1, removed: 1 });
    const a = await stored(r, asset.id);
    expect(a).toMatchObject({ state: "published", inLibrary: false });
    expect(a.preview).toBeUndefined();
    expect(await there(r, refs.preview)).toBe(false);
    expect(await there(r, refs.master)).toBe(true);
    expect(a.masterKeptUntil).toBe("2027-01-04");
  });
  it("keeps a piece whose posts are not all public", async () => {
    const r = await syncRig();
    const { asset, refs } = await addAsset(r, 1, { live: [true, false] });
    await sweep(r);
    expect((await stored(r, asset.id)).state).toBe("scheduled");
    expect(await there(r, refs.preview)).toBe(true);
  });
});

describe("library: the full file after the operator's period", () => {
  it("keeps it on day 29 and removes it on day 30", async () => {
    const r = await syncRig();
    const { asset, refs } = await addAsset(r);
    await sweep(r);
    day(r, "2027-01-03T09:00:00.000Z");
    await sweep(r);
    expect(await there(r, refs.master)).toBe(true);
    day(r, "2027-01-04T09:00:00.000Z");
    const out = await sweep(r);
    expect(out.report.removed).toBe(3);
    expect(await there(r, refs.master)).toBe(false);
    expect(await there(r, refs.ig)).toBe(false);
    const a = await stored(r, asset.id);
    expect(a.masterDeletedOn).toBe("2027-01-04");
    expect(a.master).toBeUndefined();
  });
  it("reads the period from the operator's settings, not from itself",
    async () => {
      const { STORED } = await import("./sync-kit");
      const r = await syncRig({ settings: async () =>
        ({ ...STORED, masterKeptDays: 5 }) });
      const { asset } = await addAsset(r);
      await sweep(r);
      expect((await stored(r, asset.id)).masterKeptUntil).toBe("2026-12-10");
    });
  it("holds a file a stored action still needs", async () => {
    const r = await syncRig();
    const { refs, asset } = await addAsset(r);
    await sweep(r);
    const post = fx("post", r.client, { id: uid(900), state: "ready",
      platform: "instagram", media: [refs.master],
      dueAt: "2027-01-10T06:00:00Z" });
    await r.host.ports.store.create(r.client, "post", post);
    await r.host.ports.store.create(r.client, "action", fx("action",
      r.client, { id: uid(901), idempotencyKey: "act-need-0001",
        payload: { type: "post", ref: post.id,
          hash: "a".repeat(64) }, classId: "publish-post-in-released-calendar",
        platform: "instagram", carriesArabic: false,
        allowedBy: { by: "alone" }, state: "stored" }));
    day(r, "2027-01-04T09:00:00.000Z");
    const out = await sweep(r);
    expect(out.report.held).toEqual([asset.id]);
    expect(await there(r, refs.master)).toBe(true);
    expect((await stored(r, asset.id)).master).toBe(refs.master);
  });
  it("never touches a piece still scheduled, whatever the date",
    async () => {
      const r = await syncRig();
      const { refs } = await addAsset(r, 1, { live: [true, false] });
      day(r, "2028-01-04T09:00:00.000Z");
      await sweep(r, { leftOn: "2026-01-01" });
      for (const f of Object.values(refs)) expect(await there(r, f)).toBe(true);
    });
});

describe("library: a client who has left", () => {
  it("removes files on the stated day, not a day early", async () => {
    const r = await syncRig();
    const { refs } = await addAsset(r);
    await sweep(r, { leftOn: "2026-12-06" });
    day(r, "2026-12-19T09:00:00.000Z");
    await sweep(r, { leftOn: "2026-12-06" });
    expect(await there(r, refs.master)).toBe(true);
    day(r, "2026-12-20T09:00:00.000Z");
    await sweep(r, { leftOn: "2026-12-06" });
    expect(await there(r, refs.master)).toBe(false);
  });
  it("removes the intake files too, and another client's none",
    async () => {
      const r = await syncRig();
      const { marketingSeedClient } = await import("../../../src/marketing");
      await marketingSeedClient(r.host, { client: "other-shop" });
      const mine = await put(r, "logo", "logo");
      const theirs = await put(r, "logo", "logo", "other-shop");
      await r.host.ports.store.create(r.client, "intake", fx(
        "client-intake", r.client, { files: [{ purpose: "logo",
          ref: mine }] }));
      day(r, "2026-12-20T09:00:00.000Z");
      await sweep(r, { leftOn: "2026-12-06" });
      expect(await there(r, mine)).toBe(false);
      expect(await there(r, theirs, "other-shop")).toBe(true);
    });
  it("never removes a file a waiting post needs, even then", async () => {
    const r = await syncRig();
    const keep = await put(r, "media", "keep");
    await r.host.ports.store.create(r.client, "post", fx("post", r.client,
      { id: uid(5), media: [keep], state: "ready" }));
    day(r, "2026-12-20T09:00:00.000Z");
    await sweep(r, { leftOn: "2026-12-06" });
    expect(await there(r, keep)).toBe(true);
  });
});

describe("library: a platform's own retention rule", () => {
  it("brings the removal to the platform's day", async () => {
    const r = await syncRig();
    const c = await r.host.ports.store.get(r.client, "capability",
      "instagram/publish/short-video/-") as any;
    await r.host.ports.store.replace(r.client, "capability",
      { ...c.record, retentionDays: 5 }, c.version);
    const { asset, refs } = await addAsset(r);
    await sweep(r);
    expect((await stored(r, asset.id)).removeBy).toEqual({
      date: "2026-12-10", reason: "platform-retention-rule" });
    day(r, "2026-12-09T09:00:00.000Z");
    await sweep(r);
    expect(await there(r, refs.master)).toBe(true);
    day(r, "2026-12-10T09:00:00.000Z");
    await sweep(r);
    expect(await there(r, refs.master)).toBe(false);
  });
});

describe("library: at the same instant", () => {
  it("twenty sweeps and two instances remove each file once", async () => {
    const r = await syncRig();
    const { asset, refs } = await addAsset(r);
    await sweep(r);
    day(r, "2027-01-04T09:00:00.000Z");
    const other = r.make();
    await Promise.all([...Array.from({ length: 20 }, () => sweep(r)),
      other.sweepFiles({ client: r.client })]);
    expect(await there(r, refs.master)).toBe(false);
    expect((await stored(r, asset.id)).masterDeletedOn).toBe("2027-01-04");
    const trail = await r.host.ports.audit.list(r.client) as any;
    expect(trail.entries).toHaveLength(6);
  });
  it("answers a failing Files port with a count, never a throw",
    async () => {
      const r = await syncRig();
      const { asset } = await addAsset(r);
      const boom = new Proxy({}, { get: () => () => {
        throw new Error("x"); } });
      const { marketingSync } = await import("../../../src/marketing");
      const s = marketingSync({ ...r.ports, files: boom } as any, r.caps,
        r.options);
      const out = await s.sweepFiles({ client: r.client }) as any;
      expect(out.ok === true || typeof out.code === "string").toBe(true);
      expect((await stored(r, asset.id)).state).toBe("scheduled");
    });
});

describe("library: a removal that stops half way is finished", () => {
  /** A Sync whose audit, Files or record write can be made to fail. */
  async function flaky() {
    const r = await syncRig();
    const fail = { intent: false, file: false, record: false };
    const real = r.ports as any;
    const ports = { ...real,
      audit: { ...real.audit, append: async (c: string, i: any) =>
        fail.intent && i.idempotencyKey?.startsWith("sync-removing")
          ? { ok: false, code: "invalid-entry", message: "x" }
          : real.audit.append(c, i) },
      files: { ...real.files, remove: async (c: string, f: string) =>
        fail.file ? { ok: false, code: "invalid-input", message: "x" }
          : real.files.remove(c, f) },
      store: new Proxy(real.store, { get: (t: any, n: string) =>
        n === "replace" ? async (c: string, col: string, ...a: any[]) =>
          fail.record && col === "media-asset"
            ? { ok: false, code: "version-mismatch", message: "x" }
            : t.replace(c, col, ...a) : t[n] }) };
    const { marketingSync } = await import("../../../src/marketing");
    const sync = marketingSync(ports, r.caps, r.options);
    return { r, fail, sync };
  }
  const at = async (r: SyncRig, f: any, iso: string) => {
    day(r, iso);
    return f.sync.sweepFiles({ client: r.client }) as Promise<any>;
  };
  for (const point of ["intent", "file", "record"] as const) {
    it(`finishes the work after a failure of the ${point}`, async () => {
      const f = await flaky();
      const { asset, refs } = await addAsset(f.r);
      (f.fail as any)[point] = true;
      const first = await at(f.r, f, "2026-12-06T09:00:00.000Z");
      expect(first.report.failed).toBeGreaterThan(0);
      const early = await stored(f.r, asset.id);
      expect(early.state).toBe("scheduled");
      expect(await there(f.r, refs.preview))
        .toBe(point === "intent" || point === "file");
      (f.fail as any)[point] = false;
      await at(f.r, f, "2026-12-06T09:05:00.000Z");
      const done = await stored(f.r, asset.id);
      expect(done).toMatchObject({ state: "published", inLibrary: false });
      expect(await there(f.r, refs.preview)).toBe(false);
    });
    it(`finishes the master after a failure of the ${point}`, async () => {
      const f = await flaky();
      const { asset, refs } = await addAsset(f.r);
      await at(f.r, f, "2026-12-06T09:00:00.000Z");
      (f.fail as any)[point] = true;
      await at(f.r, f, "2027-01-04T09:00:00.000Z");
      expect((await stored(f.r, asset.id)).master).toBe(refs.master);
      (f.fail as any)[point] = false;
      await at(f.r, f, "2027-01-04T09:05:00.000Z");
      const done = await stored(f.r, asset.id);
      expect(done.master).toBeUndefined();
      expect(done.masterDeletedOn).toBe("2027-01-04");
      expect(await there(f.r, refs.master)).toBe(false);
    });
  }
  it("removes nothing when the intent cannot be written", async () => {
    const f = await flaky();
    const { refs } = await addAsset(f.r);
    f.fail.intent = true;
    await at(f.r, f, "2026-12-06T09:00:00.000Z");
    for (const x of Object.values(refs)) expect(await there(f.r, x)).toBe(true);
  });
});
