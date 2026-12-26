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
