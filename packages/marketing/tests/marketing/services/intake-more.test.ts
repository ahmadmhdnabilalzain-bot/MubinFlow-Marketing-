import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { rig } from "./intake-kit";

describe("details and gaps", () => {
  it("keeps what was given and lists what is missing", async () => {
    const r = await rig();
    const g0: any = await r.intake.gaps({ session: r.owner,
      client: r.client });
    expect(g0.missing).toEqual(["file-logo", "file-profile",
      "file-licence", "file-catalogue", "website", "social-links"]);
    const s: any = await r.intake.saveDetails({ session: r.owner,
      client: r.client, website: "https://shop.example/",
      notesData: "We want more walk-ins." });
    expect(s).toMatchObject({ ok: true,
      saved: ["website", "notesData"] });
    const i = (await r.list(r.client, "intake"))[0];
    expect(i).toMatchObject({ website: "https://shop.example/",
      socialLinks: [], notesData: "We want more walk-ins." });
    const g1: any = await r.intake.gaps({ session: r.owner,
      client: r.client });
    expect(g1.missing).not.toContain("website");
  });
  it("refuses a card number in the notes, and nothing to store",
    async () => {
      const r = await rig();
      const a: any = await r.intake.saveDetails({ session: r.owner,
        client: r.client, notesData: "pay 4111 1111 1111 1111" });
      expect(a.code).toBe("card-number-refused");
      const b: any = await r.intake.saveDetails({ session: r.owner,
        client: r.client });
      expect(b.code).toBe("bad-input");
      expect(await r.list(r.client, "intake")).toEqual([]);
    });
  it("keeps files and details together", async () => {
    const r = await rig();
    const ref = await r.put("hello", "profile");
    await r.intake.saveDetails({ session: r.owner, client: r.client,
      notesData: "note" });
    await r.intake.attach({ session: r.owner, client: r.client,
      files: [{ purpose: "profile", ref }] });
    const i = (await r.list(r.client, "intake"))[0];
    expect(i.notesData).toBe("note");
    expect(i.files).toHaveLength(1);
  });
});

const walk = (o: object) => Object.entries(o)
  .filter(([, v]) => typeof v === "function") as
  [string, (i: unknown) => Promise<any>][];

describe("nothing throws", () => {
  it("answers every method with a boolean ok", async () => {
    const r = await rig();
    const nasty = fc.oneof(fc.constant(null), fc.constant(undefined),
      fc.anything(), fc.record({ session: fc.anything(),
        client: fc.constant(r.client), files: fc.anything(),
        ref: fc.anything(), website: fc.anything(),
        notesData: fc.anything() }, { requiredKeys: [] }));
    const methods = walk(r.intake);
    expect(methods).toHaveLength(5);
    for (const [name, f] of methods) {
      await fc.assert(fc.asyncProperty(nasty, async (v) => {
        const a = await f(v);
        expect(typeof a?.ok, name).toBe("boolean");
        if (!a.ok) expect(typeof a.code, name).toBe("string");
      }), { numRuns: 60 });
    }
  });
  it("survives a throwing getter, a Proxy and a throwing port",
    async () => {
      const r = await rig();
      const getter = { client: r.client, get session(): string {
        throw new Error("x");
      } };
      const proxy = new Proxy({}, { get: () => { throw new Error("x"); },
        has: () => { throw new Error("x"); },
        ownKeys: () => { throw new Error("x"); } });
      const input = { session: r.owner, client: r.client, ref: "a/b.txt",
        files: [{ purpose: "other", ref: "a/b.txt" }],
        website: "https://a.b/" };
      const fail = () => { throw new Error("x"); };
      const boom = new Proxy({}, { get: () => fail });
      for (const [name, f] of walk(r.intake)) {
        for (const v of [getter, proxy]) {
          expect(typeof (await f(v)).ok, name).toBe("boolean");
        }
      }
      for (const port of ["store", "files", "identity", "notify", "audit",
        "clock"] as const) {
        const bad = { ...r.host.ports, [port]: boom };
        const svc = (await import("../../../src/marketing"))
          .marketingIntake(bad as any, { reader: async () =>
            ({ ok: true, text: "x" }) });
        for (const [name, f] of walk(svc)) {
          expect(typeof (await f(input)).ok, `${port} ${name}`)
            .toBe("boolean");
        }
      }
    });
});
