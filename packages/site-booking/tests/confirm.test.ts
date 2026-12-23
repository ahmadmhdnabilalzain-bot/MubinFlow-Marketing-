import { describe, expect, it } from "vitest";
import { MON, rig, who } from "./kit";
import { MIN_MS } from "../src/uaetime";
import { clientGroupShown, clientLine, filedArabic }
  from "../../../org/client-arabic/lines";

describe("confirmation and links", () => {
  it("confirms in English with change and cancel links", async () => {
    const { svc } = rig();
    const r = await svc.book({ start: MON, ...who });
    if (!r.ok) throw new Error("setup");
    expect(r.message.dir).toBe("ltr");
    expect(r.message.body).toContain("Monday 21 December 2026");
    expect(r.message.body).toContain("09:00 - 09:30 UAE time (UTC+4)");
    expect(r.message.body).toContain(
      "https://shop.example/booking/tok1/change");
    expect(r.message.body).toContain(
      "https://shop.example/booking/tok1/cancel");
  });

  it("confirms in Arabic, right to left, same links", async () => {
    const { svc } = rig();
    const r = await svc.book({ start: MON, ...who, lang: "ar" });
    if (!r.ok) throw new Error("setup");
    const shown = clientGroupShown("site-booking.mon");
    expect(r.message.dir).toBe(shown ? "rtl" : "ltr");
    expect(r.message.lang).toBe(shown ? "ar" : "en");
    expect(r.message.subject).toBe(
      clientLine("site-booking.confirmedSubject").ar);
    expect(r.message.body).toContain(`${clientLine("site-booking.mon").ar} 21 `
      + `${clientLine("site-booking.dec").ar} 2026`);
    expect(r.message.body).toContain(
      clientLine("site-booking.when", { day: "d", span: "s" }).ar.slice(4));
    expect(r.message.body).toContain("/booking/tok1/change");
  });

  it("the change link moves it, the cancel link ends it", async () => {
    const { svc, cal } = rig();
    const r = await svc.book({ start: MON, ...who });
    if (!r.ok) throw new Error("setup");
    const moved = await svc.change(r.booking.token, MON + 60 * MIN_MS);
    expect(moved).toMatchObject({ ok: true,
      booking: { start: MON + 60 * MIN_MS } });
    if (!moved.ok) throw new Error("setup");
    expect(moved.message.subject).toBe("Your booking has moved");
    expect(cal.events.size).toBe(1); // old event removed
    const gone = await svc.cancel(r.booking.token);
    expect(gone).toMatchObject({ ok: true,
      booking: { status: "cancelled" } });
    expect(cal.events.size).toBe(0);
  });

  it("a wrong or used token is refused", async () => {
    const { svc } = rig();
    const r = await svc.book({ start: MON, ...who });
    if (!r.ok) throw new Error("setup");
    expect(await svc.cancel("nope")).toMatchObject({ code: "unknown" });
    await svc.cancel(r.booking.token);
    expect(await svc.cancel(r.booking.token))
      .toMatchObject({ code: "cancelled" });
    expect(await svc.change(r.booking.token, MON))
      .toMatchObject({ code: "cancelled" });
  });

  it("a move into a taken slot is refused and changes nothing", async () => {
    const { svc } = rig();
    const a = await svc.book({ start: MON, ...who });
    await svc.book({ start: MON + 30 * MIN_MS, ...who });
    if (!a.ok) throw new Error("setup");
    const r = await svc.change(a.booking.token, MON + 30 * MIN_MS);
    expect(r).toMatchObject({ ok: false, code: "clash" });
    expect((await svc.lookup(a.booking.token))?.start).toBe(MON);
  });

  it("states no price anywhere", async () => {
    const { svc } = rig();
    const r = await svc.book({ start: MON, ...who });
    if (!r.ok) throw new Error("setup");
    expect(r.message.body).not.toMatch(/AED|price|\$|درهم|سعر/i);
  });
});

describe("until the gate passes", () => {
  it("the client reads the English where Arabic is not yet gated", () => {
    const l = clientLine("site-booking.mon");
    const shown = clientGroupShown("site-booking.mon");
    expect(l.ar).toBe(shown ? filedArabic("site-booking.mon") : l.en);
  });
});
