// FIX-FOLLOWUPS-7: lang and dir follow whether the group is shown in
// Arabic. Ungated, an Arabic request reads English left to right; with
// the gate passed, the same request reads Arabic right to left.
import { describe, expect, it, vi } from "vitest";
import { MON, rig, who } from "./kit";

describe("the message follows the gate", () => {
  it("reads English, ltr, while the group is not gated", async () => {
    vi.resetModules();
    vi.doMock("../../../org/client-arabic/gated.json", () => ({
      default: { gated: [] } }));
    const { rig: r2 } = await import("./kit");
    const res = await r2().svc.book({ start: MON, ...who, lang: "ar" });
    if (!res.ok) throw new Error("setup");
    expect(res.message).toMatchObject({ lang: "en", dir: "ltr" });
    expect(res.message.body).toMatch(/^Hello/);
    vi.doUnmock("../../../org/client-arabic/gated.json");
  });
  it("reads Arabic, rtl, once the group is gated", async () => {
    vi.resetModules();
    vi.doMock("../../../org/client-arabic/gated.json", () => ({
      default: { gated: ["site-booking"] } }));
    const { rig: r2 } = await import("./kit");
    const res = await r2().svc.book({ start: MON, ...who, lang: "ar" });
    if (!res.ok) throw new Error("setup");
    expect(res.message).toMatchObject({ lang: "ar", dir: "rtl" });
    vi.doUnmock("../../../org/client-arabic/gated.json");
  });
  it("an English request is English and ltr either way", async () => {
    const res = await rig().svc.book({ start: MON, ...who });
    if (!res.ok) throw new Error("setup");
    expect(res.message).toMatchObject({ lang: "en", dir: "ltr" });
  });
});
