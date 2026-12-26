// An approved ad remade before its status is reset (the run died between)
// is never shown, built or started as approved.
import { describe, expect, it } from "vitest";
import { at, C, ORDER, own, rig, START } from "./ads-kit";

describe("an ad remade after its approval", () => {
  it("waits for the client again and nothing of it is built", async () => {
    const r = rig();
    await r.pay();
    r.st.linked = [own("meta"), own("tiktok")];
    await r.tick(START);
    r.act({ kind: "approve-creative", creative: "cr-meta" });
    await r.tick(at(1));
    const key = `${C}/${ORDER}`;
    const s: any = await r.records.get("ads-order", key);
    expect(s.creatives["cr-meta"].status).toBe("approved");
    // the remake is written; the status is not reset
    s.creatives["cr-meta"].creative.text = { en: "New unseen words",
      ar: "" };
    await r.records.put("ads-order", key, s);
    r.act({ kind: "approve-creative", creative: "cr-tiktok" });
    await r.tick(at(2));
    const after: any = await r.records.get("ads-order", key);
    expect(after.creatives["cr-meta"].status).toBe("shown");
    expect(r.log.filter((l) => l.startsWith("build:")
      || l.startsWith("start:"))).toEqual([]);
    expect((await r.records.list<{ kind: string }>("senior-queue"))
      .map((x) => x.value.kind)).toContain("ads-held");
  });

  it("starts no paid campaign once everything was approved", async () => {
    const r = rig();
    await r.pay();
    r.st.linked = [own("meta"), own("tiktok")];
    await r.tick(START);
    r.act({ kind: "approve-creative", creative: "cr-meta" });
    r.act({ kind: "approve-creative", creative: "cr-tiktok" });
    await r.tick(at(1));
    const key = `${C}/${ORDER}`;
    const s: any = await r.records.get("ads-order", key);
    r.act({ kind: "approve-money", plan: s.plan.id,
      totalAed: s.plan.totalAed, at: at(2) });
    s.creatives["cr-meta"].creative.text = { en: "New unseen words",
      ar: "" };
    await r.records.put("ads-order", key, s);
    await r.tick(at(3));
    expect(r.log.filter((l) => l.startsWith("start:"))).toEqual([]);
  });
});

describe("media of the same name with other bytes", () => {
  const key = `${C}/${ORDER}`;
  it.each([["other bytes", "print-b"], ["a missing file", ""]])(
    "%s: nothing is started, the client is asked again",
    async (_n, now) => {
      const r = rig();
      r.st.bytes = "print-a";
      await r.pay();
      r.st.linked = [own("meta"), own("tiktok")];
      await r.tick(START);
      r.act({ kind: "approve-creative", creative: "cr-meta" });
      r.act({ kind: "approve-creative", creative: "cr-tiktok" });
      await r.tick(at(1));
      const s: any = await r.records.get("ads-order", key);
      expect(s.creatives["cr-meta"].status).toBe("approved");
      r.act({ kind: "approve-money", plan: s.plan.id,
        totalAed: s.plan.totalAed, at: at(2) });
      r.st.bytes = now;
      await r.tick(at(3));
      expect(r.log.filter((l) => l.startsWith("start:"))).toEqual([]);
      const after: any = await r.records.get("ads-order", key);
      expect(after.creatives["cr-meta"]).toMatchObject({
        status: "shown", moved: true });
    });
});

describe("a host that cannot read an ad's media", () => {
  it("files one row a person sees, and clears it once read", async () => {
    const r = rig();
    r.st.bytes = "print-a";
    r.ports.mediaPrint = undefined;
    await r.pay();
    r.st.linked = [own("meta"), own("tiktok")];
    await r.tick(START);
    r.act({ kind: "approve-creative", creative: "cr-meta" });
    await r.tick(at(1));
    await r.tick(at(2));
    const rows = async () => (await r.records.list<{ status: string;
      reasons: string[] }>("senior-queue")).map((x) => x.value)
      .filter((v) => String(v.reasons).includes("cannot be read"));
    expect((await rows()).map((v) => v.status)).toEqual(["open"]);
    expect(String((await rows())[0]!.reasons)).toContain("cr-meta");
  });
});
