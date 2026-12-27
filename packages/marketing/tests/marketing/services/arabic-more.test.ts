import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { arabicRig, file, HASH, HASH2 } from "./arabic-kit";
import { OPERATOR, uid } from "./kit";

const UNSURE = "اشتر القهوة اليوم من رمال";
const codes = (a: any) => (a.problems as any[]).map((p) => p.what);
const ask = (t: any) => t.check.check({ client: t.client, piece: t.piece });
const sure = (t: any, who = t.owner) => t.check.confirm({ session: who,
  client: t.client, piece: t.piece });

describe("the client's confirmation", () => {
  it("lists the differences of an unsure file for the client", async () => {
    const t = await arabicRig({ transcript: UNSURE });
    const a: any = await ask(t);
    const p = a.problems.find((x: any) => x.what === "transcript-unsure");
    expect(p.who).toBe("client");
    expect(p.differences[0]).toMatchObject({ kind: "missing",
      scriptWord: expect.any(String) });
    expect(Object.keys(p.differences[0]).sort()).toEqual(["kind",
      "scriptIndex", "scriptWord", "transcriptIndex", "transcriptWord"]);
  });
  it("is stored against the hash and lifts an unsure file", async () => {
    const t = await arabicRig({ transcript: UNSURE });
    expect(await sure(t)).toMatchObject({ ok: true, fileHash: HASH,
      duplicate: false });
    expect((await ask(t)).ready).toBe(true);
    const g = await t.host.ports.store.get(t.client,
      "arabic-confirmation", `${t.piece}/${HASH}`);
    expect(g).toMatchObject({ ok: true,
      record: { by: { userId: "u-owner-1", role: "client-owner" } } });
  });
  it("answers a second confirmation of the same file with the first",
    async () => {
      const t = await arabicRig();
      await sure(t);
      expect(await sure(t, t.member)).toMatchObject({ ok: true,
        duplicate: true });
    });
  it("is not valid for a new render", async () => {
    const t = await arabicRig({ transcript: UNSURE });
    await sure(t);
    await file(t, HASH2, 7);
    const a: any = await ask(t);
    expect(a).toMatchObject({ ready: false, fileHash: HASH2 });
    expect(codes(a)).toContain("transcript-unsure");
  });
  it("is refused to the operator standing in for the client", async () => {
    const t = await arabicRig({ transcript: UNSURE });
    const r = await sure(t, t.operator);
    expect(r).toMatchObject({ ok: false, code: "not-permitted" });
    expect(codes(await ask(t))).toContain("transcript-unsure");
  });
  it("is refused to another client's user and to no one", async () => {
    const t = await arabicRig();
    expect((await sure(t, "nobody")).ok).toBe(false);
    const other = t.sign({ ...OPERATOR, userId: "u-x", role: "client-owner" },
      "other-cafe");
    expect((await sure(t, other)).ok).toBe(false);
  });
  it("does not lift a failed comparison", async () => {
    const t = await arabicRig({ transcript: "اشتر القهوة الطازجة اليوم من" });
    await sure(t);
    const a: any = await ask(t);
    expect(a.ready).toBe(false);
    expect(codes(a)).toContain("transcript-failed");
  });
  it("is refused with no file hash", async () => {
    const t = await arabicRig({ file: false });
    expect(await sure(t)).toMatchObject({ ok: false, code: "no-file" });
  });
});

describe("the lettering", () => {
  const screen = { script: null, onScreen: ["رمال ٣ فقط"] };
  const set = (t: any, by: boolean) => t.host.ports.store.create(t.client,
    "arabic-lettering", { client: t.client, piece: t.piece,
      asset: uid(2), setByRenderer: by, at: "2026-12-06T09:31:00Z" });
  it("holds lettering a model drew", async () => {
    const t = await arabicRig(screen);
    await set(t, false); await sure(t);
    expect(codes(await ask(t))).toContain("lettering-drawn-by-model");
  });
  it("holds lettering nobody has confirmed", async () => {
    const t = await arabicRig(screen);
    await set(t, true);
    expect(codes(await ask(t))).toContain("lettering-unconfirmed");
  });
  it("passes renderer lettering the client looked at", async () => {
    const t = await arabicRig(screen);
    await set(t, true); await sure(t);
    expect(await ask(t)).toMatchObject({ ready: true });
  });
  it("does not need the client's look when the setting is off",
    async () => {
      const t = await arabicRig({ ...screen, arabicCheck: false });
      await set(t, true); await sure(t);
      expect((await ask(t)).ready).toBe(true);
      const u = await arabicRig({ script: null, onScreen: ["٣"],
        arabicCheck: false });
      await set(u, true);
      expect(codes(await ask(u))).not.toContain("client-has-not-looked");
    });
});

describe("the records", () => {
  const all = async (t: any) => (await t.host.ports.store.list(t.client,
    "arabic-check")).records.map((r: any) => r.record);
  it("stores one record for each check made, with evidence", async () => {
    const t = await arabicRig();
    await sure(t);
    const a: any = await ask(t);
    const rs = await all(t);
    expect(rs.map((r: any) => r.check).sort()).toEqual(["brand-sheet",
      "client-confirmation", "grammar-and-agreement", "speech-transcript",
      "viewer-listening"]);
    expect(rs.every((r: any) => r.result === "passed")).toBe(true);
    expect(a.recorded).toBe(5);
  });
  it("records a failure as failed with its positions", async () => {
    const t = await arabicRig({ transcript: "اشتر القهوة من" });
    await ask(t);
    const r = (await all(t)).find((x: any) => x.check === "speech-transcript");
    expect(r).toMatchObject({ result: "failed", subject: "speech" });
    expect(r.evidenceData).toContain("missing@");
  });
  it("records once from twenty calls at one instant", async () => {
    const t = await arabicRig();
    const rs = await Promise.all(Array.from({ length: 20 }, () => ask(t)));
    expect(rs.every((x) => x.ok)).toBe(true);
    expect((await all(t)).length).toBe(4);
  });
  it("records once from two instances over one host", async () => {
    const t = await arabicRig();
    const b = t.make();
    await Promise.all([ask(t), b.check({ client: t.client,
      piece: t.piece }), ask(t), b.check({ client: t.client,
      piece: t.piece })]);
    expect((await all(t)).length).toBe(4);
  });
  it("records the lettering and its result", async () => {
    const t = await arabicRig({ script: null, onScreen: ["رمال ٣"] });
    await t.host.ports.store.create(t.client, "arabic-lettering", {
      client: t.client, piece: t.piece, asset: uid(2),
      setByRenderer: false, at: "2026-12-06T09:31:00Z" });
    await ask(t);
    const r = (await all(t)).find((x: any) => x.check === "lettering");
    expect(r).toMatchObject({ result: "failed" });
  });
  it("enters the check and the confirmation in the trail once",
    async () => {
      const t = await arabicRig();
      await sure(t);
      await Promise.all([ask(t), ask(t), ask(t)]);
      const e = (await t.host.ports.audit.list(t.client)) as any;
      const k = e.entries.map((x: any) => x.kind);
      expect(k.filter((x: string) => x === "arabic-confirmation"))
        .toHaveLength(1);
      expect(k.filter((x: string) => x === "arabic-check")).toHaveLength(1);
    });
  it("cannot be replaced or removed", async () => {
    const t = await arabicRig();
    await ask(t);
    const [r] = await all(t);
    const s = t.host.ports.store;
    expect((await s.replace(t.client, "arabic-check", r, 1)).ok).toBe(false);
    expect((await s.remove(t.client, "arabic-check", r.id, 1)).ok)
      .toBe(false);
  });
  it("tells the operator once of each file what only they can supply",
    async () => {
      const t = await arabicRig({ transcript: null });
      const advice = async () => {
        await Promise.all([ask(t), ask(t), ask(t)]);
        const l = await t.host.ports.notify.list(t.client,
          { kind: "operator" });
        return (l as any).items.filter((i: any) =>
          i.kind === "operator-advice").length;
      };
      expect(await advice()).toBe(1);
      // a new render that still lacks it is a new opening
      await file(t, HASH2, 7);
      expect(await advice()).toBe(2);
    });
});

describe("another client's piece", () => {
  it("is not read through this client", async () => {
    const t = await arabicRig();
    const a = await t.check.check({ client: "other-cafe", piece: t.piece });
    expect(codes(a)).toEqual(["texts-missing"]);
  });
});

describe("no method throws", () => {
  it("answers anything with a boolean ok", async () => {
    const t = await arabicRig();
    for (const [n, f] of Object.entries(t.check)) {
      await fc.assert(fc.asyncProperty(fc.anything(), async (v) => {
        const a: any = await (f as any)(v);
        expect(typeof a.ok, n).toBe("boolean");
      }), { numRuns: 80 });
    }
    const bad = { get client() { throw new Error("x"); } };
    expect((await t.check.check(bad as any)).ok).toBe(false);
    expect((await t.check.check(new Proxy({}, { get() { throw 1; } }) as any))
      .ok).toBe(false);
  });
  it("survives ports that throw", async () => {
    const t = await arabicRig();
    const boom = new Proxy({}, { get: () => () => { throw new Error("x"); } });
    for (const k of ["store", "media", "viewer", "notify", "clock",
      "identity", "audit"]) {
      const c = (await import("../../../src/marketing")).marketingArabic(
        { ...t.ports, [k]: boom } as any, t.settings);
      for (const f of [c.check, c.confirm]) {
        const a: any = await f({ client: t.client, piece: t.piece,
          session: t.owner });
        expect(typeof a.ok, k).toBe("boolean");
      }
    }
  });
});
