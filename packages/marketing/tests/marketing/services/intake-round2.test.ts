import { describe, expect, it } from "vitest";
import { marketingCardNumberSpans } from "@payroll/contract";
import { marketingIntake, marketingRefuse } from "../../../src/marketing";
import { TABLE, enc, reader, rig, type Rig } from "./intake-kit";

const BANK = { ...TABLE, sectors: [...TABLE.sectors, { id: "banking",
  advertising: "regulated", termsEn: ["banking"], termsAr: ["بنك"] }] };
const read = async (r: Rig, text: string, more: object = {}) => {
  const ref = await r.put(text, "licence");
  return (r.intake as any).readLicence({ session: r.owner,
    client: r.client, ref, ...more });
};
const attach = (r: Rig, text: string, purpose = "catalogue",
  who = r.owner) => r.put(text, purpose).then((ref) =>
  (r.intake as any).attach({ session: who, client: r.client,
    files: [{ purpose, ref }] }));
const stored = async (r: Rig) =>
  JSON.stringify(await r.list(r.client, "customer-material"));

describe("the verdict rests on the whole text", () => {
  it("sees Banking past the cut, in English and in Arabic", async () => {
    const en = "Coffee and bakery coffee and bakery coffee";
    for (const [line, last] of [[en, "Banking"],
      [Array(8).fill("قهوة").join(" "), "بنك"]] as const) {
      const r = await rig({}, BANK);
      await r.setRegulated(false);
      const text = `${Array(70).fill(line).join("\n")}\n${last}`;
      expect(text.length).toBeGreaterThan(2800);
      const a = await read(r, text);
      expect(a).toMatchObject({ verdict: "regulated", regulated: true });
      expect((await r.profile()).regulated.value).toBe(true);
      const m = (await r.list(r.client, "customer-material"))[0];
      expect(m.textData.length).toBeLessThanOrEqual(2000);
    }
  });
  it("is unsure when the text is too long to judge or was cut", async () => {
    const r = await rig({ maxJudgeChars: 100 });
    await r.setRegulated(false);
    const t = Array(30).fill("Coffee").join("\n");
    expect(await read(r, t)).toMatchObject({ verdict: "unsure" });
    const q = await rig({ reader: async (i) => ({ ...(await reader(i)),
      truncated: true }) as any });
    await q.setRegulated(false);
    expect(await read(q, "Coffee")).toMatchObject({ verdict: "unsure" });
  });
  it("judges before taking a card number out", async () => {
    const r = await rig({}, BANK);
    await r.setRegulated(false);
    const a = await read(r, "Coffee; Banking 4111 1111 1111 1111");
    expect(a).toMatchObject({ verdict: "regulated", regulated: true });
    const s = await stored(r);
    expect(s).toContain("Banking");
    expect(s).toContain("[card number removed]");
    expect(s).not.toContain("4111");
  });
});

describe("card numbers in documents", () => {
  const shapes: [string, string][] = [
    ["separate lines", "Pay:\n4111\n1111\n1111\n1111\nthanks"],
    ["a table row", "Pay | 4111 | 1111 | 1111 | 1111 | thanks"],
    ["wide gaps", "Pay 4111         1111         1111         1111 thanks"],
    ["plain", "Pay 4111111111111111 thanks"],
  ];
  for (const [name, text] of shapes) {
    it(`takes out the digits only: ${name}`, async () => {
      const r = await rig();
      const a = await attach(r, text);
      expect(a.files[0]).toMatchObject({ status: "stored", leftOut: 1 });
      const s = await stored(r);
      expect(s).not.toMatch(/4111|1111/);
      expect(s).toContain("Pay");
      expect(s).toContain("thanks");
    });
  }
  it("finds spans, and leaves a disguise out of scope", () => {
    const t = "a 4111 1111 1111 1111 b";
    const sp = marketingCardNumberSpans(t, { mode: "document" });
    expect(sp).toEqual([{ start: 2, end: 21 }]);
    expect(marketingCardNumberSpans("4111|1111|1111|1111"))
      .toEqual([]);
    expect(marketingCardNumberSpans(
      "41111111. The rest is 11111111.", { mode: "document" })).toEqual([]);
  });
  it("refuses a file that is only a card number, and tells", async () => {
    const r = await rig();
    const a = await attach(r, "4111 1111 1111 1111");
    expect(a.files[0]).toMatchObject({ status: "refused",
      reason: "card-number" });
    expect(a.files[0].message).toContain("card number");
    expect(await r.list(r.client, "customer-material")).toEqual([]);
    expect((await r.inbox(r.ownerWho)).filter(
      (x: any) => x.kind === "failure-notice")).toHaveLength(1);
  });
});

describe("who is told", () => {
  it("tells the owner when a member or the operator attached", async () => {
    const r = await rig();
    const sw: any = await r.host.ports.store.get(r.client, "switch",
      r.client);
    const owner = { kind: "user", userId: sw.record.changedBy.userId,
      role: "client-owner" };
    const member = r.sign({ userId: "u-m", name: "Mia M",
      role: "client-member" });
    const texts = ["a 4111 1111 1111 1111 b", "c 4111 1111 1111 1111 d"];
    await attach(r, texts[0] as string, "catalogue", member);
    await attach(r, texts[1] as string, "other", r.operator);
    await attach(r, texts[1] as string, "other", r.operator);
    const items = (await r.inbox(owner)).filter(
      (x: any) => x.kind === "failure-notice");
    expect(items).toHaveLength(2);
  });
});

describe("true words", () => {
  it("says what was cut and what was left out", async () => {
    const r = await rig({ maxText: 40, maxFullText: 100 });
    const a = await attach(r, `${"word ".repeat(30)} 4111 1111 1111 1111`);
    expect(a.files[0].message).toMatch(/cut/);
    expect(a.files[0].message).not.toBe("Kept.");
    expect(a.files[0].cut).toBe(true);
  });
  it("does not say nothing was kept", async () => {
    const r = await rig();
    const bad = { ...r.host.ports, clock: { now: async () => {
      throw new Error("x"); } } };
    const svc: any = marketingIntake(bad as any, { reader });
    const a = await svc.attach({ session: r.owner, client: r.client,
      files: [{ purpose: "other", ref: "a/b.txt" }] });
    expect(a.ok).toBe(false);
    expect(a.message).not.toMatch(/nothing was kept/);
  });
});

describe("a reader and a table that misbehave", () => {
  it("a reader that never answers loses only its file", async () => {
    const r = await rig({ readerTimeoutMs: 50, reader: async (i) =>
      new TextDecoder().decode(i.bytes) === "HANG"
        ? new Promise(() => {}) : reader(i) });
    const hang = await r.put("HANG"), ok = await r.put("fine");
    const a: any = await r.intake.attach({ session: r.owner,
      client: r.client, files: [{ purpose: "other", ref: hang },
        { purpose: "other", ref: ok }] });
    expect(a.files.map((f: any) => f.reason ?? f.status))
      .toEqual(["unreadable", "stored"]);
  });
  it("a table that never answers gives unsure", async () => {
    const r = await rig();
    await r.setRegulated(false);
    const store = { ...r.host.ports.store, list: (c: string, k: string) =>
      (k === "regulated-sectors" ? new Promise(() => {})
        : r.host.ports.store.list(c, k as any)) };
    const svc: any = marketingIntake({ ...r.host.ports,
      store } as any, { reader, tableTimeoutMs: 50 });
    const ref = await r.put("Coffee", "licence");
    expect(await svc.readLicence({ session: r.owner, client: r.client,
      ref })).toMatchObject({ verdict: "unsure", regulated: true });
  });
  it("checks the reader's answer and the batch goes on", async () => {
    const answers: any[] = [{ ok: true }, { ok: true, text: 5 },
      { ok: true, text: {} }, undefined, null, "text", { ok: false },
      "THROW"];
    for (const ans of answers) {
      const r = await rig({ reader: async (i) => {
        const t = new TextDecoder().decode(i.bytes);
        if (t === "BAD") {
          if (ans === "THROW") throw new Error("x");
          return ans;
        }
        return reader(i);
      } });
      const bad = await r.put("BAD"), ok = await r.put("fine");
      const a: any = await r.intake.attach({ session: r.owner,
        client: r.client, files: [{ purpose: "other", ref: bad },
          { purpose: "other", ref: ok }] });
      expect(a.files.map((f: any) => f.reason ?? f.status),
        JSON.stringify(ans)).toEqual(["unreadable", "stored"]);
      expect(await stored(r)).not.toContain("undefined");
    }
    const boom = (() => { throw new Error("x"); }) as any;
    const sync = await rig({ reader: boom });
    const a = await attach(sync, "x", "other");
    expect(a.files[0].reason).toBe("unreadable");
  });
});

describe("audit and one purpose", () => {
  it("audits each attachment once", async () => {
    const r = await rig();
    const ref = await r.put("hello", "profile");
    await Promise.all(Array.from({ length: 20 }, () => r.intake.attach({
      session: r.owner, client: r.client,
      files: [{ purpose: "profile", ref }] } as any)));
    const t: any = await r.host.ports.audit.list(r.client);
    expect(t.entries.filter((e: any) => e.kind === "setting"))
      .toHaveLength(1);
  });
  it("changes no flag when the audit entry is refused", async () => {
    const r = await rig();
    await r.setRegulated(false);
    const audit = { ...r.host.ports.audit, append: async () =>
      marketingRefuse("invalid-entry", "down") };
    const svc: any = marketingIntake({ ...r.host.ports, audit } as any, {
      reader });
    const ref = await r.put("Medical clinic", "licence");
    const a = await svc.readLicence({ session: r.owner, client: r.client,
      ref });
    expect(a).toMatchObject({ ok: false, code: "audit-failed" });
    expect((await r.profile()).regulated.value).toBe(false);
  });
  it("gives a file one purpose", async () => {
    const r = await rig();
    const ref = await r.put("Medical clinic", "licence");
    const one: any = await r.intake.attach({ session: r.owner,
      client: r.client, files: [{ purpose: "licence", ref },
        { purpose: "other", ref }] });
    expect(one.files.map((f: any) => f.reason ?? f.status))
      .toEqual(["stored", "purpose-conflict"]);
    const two: any = await r.intake.attach({ session: r.owner,
      client: r.client, files: [{ purpose: "catalogue", ref }] });
    expect(two.files[0].reason).toBe("purpose-conflict");
    const g: any = await r.intake.gaps({ session: r.owner,
      client: r.client });
    expect(g.missing).not.toContain("file-licence");
    expect(g.missing).toContain("file-catalogue");
    const x = await rig();
    const o = await x.put("Coffee", "other");
    await x.intake.attach({ session: x.owner, client: x.client,
      files: [{ purpose: "other", ref: o }] });
    const l: any = await (x.intake as any).readLicence({ session: x.owner,
      client: x.client, ref: o });
    expect(l.code).toBe("purpose-conflict");
  });
});
void enc;
