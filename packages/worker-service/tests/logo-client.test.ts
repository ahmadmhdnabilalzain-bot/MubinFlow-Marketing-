// The reminder of a kept logo kit: a regulated client's silence never
// approves, so its line must not say it does (LEDGER 4rn, 4sy).
import { describe, expect, it } from "vitest";
import { marketingClientArabicLines } from "@payroll/contract";
import { logoClientSteps } from "../src/logo-client";
import type { LogoEvent } from "../src/logo-order";
import type { LogoEvents } from "../src/logo-ports";
import { memoryRecords } from "../src/records";
import { queuedMessages } from "../src/client-messages";

const T0 = "2026-12-20T06:00:00.000Z";
const SHOWN_AT = "2026-12-20T06:10:00.000Z";
const LATER = "2026-12-21T07:00:00.000Z";
const SHOWN: LogoEvent[] = [{ kind: "intake" }, { kind: "brief-confirmed" },
  { kind: "paid" }, { kind: "routes", set: 1, routes: 5, at: T0 },
  { kind: "picked", concept: "c1-1", at: T0 },
  { kind: "kit", languages: ["en"] }, { kind: "kit-gates" },
  { kind: "approved" }];

async function remind(regulated: boolean | undefined) {
  const records = memoryRecords();
  await records.put("logo-order-file", "demo/L1", { client: "demo",
    order: "L1", opened: T0, ...(regulated === undefined ? {}
      : { regulated }) });
  const ev: LogoEvents = { orders: async () => ["L1"],
    list: async () => SHOWN, add: async () => {} };
  const e = { records, host: { ports: { notify: { put: async () => ({
    ok: true }) }, store: { get: async () => ({ ok: false }) } } } } as never;
  await logoClientSteps(e, ev, "demo", SHOWN_AT);
  await logoClientSteps(e, ev, "demo", LATER);
  const m = (await queuedMessages(records, "demo"))
    .find((x) => x.kind === "reminder");
  return m!;
}

describe("the logo kit reminder", () => {
  it("never says silence approves for a regulated client", async () => {
    for (const r of [true, undefined]) {
      const m = await remind(r);
      expect(m.en).not.toMatch(/treat it as approved/);
      expect(m.en).toMatch(/will not treat silence as approval/);
    }
  });
  it("has the Arabic of the line beside the one for the rest", () => {
    const l = marketingClientArabicLines("logo");
    const own = l.find((x) => x.id === "client.logo.msg.reminder-regulated");
    expect(own?.ar).toMatch(/لن نعدّ سكوتك موافقة/);
    expect(own?.ar).not.toMatch(/فسنعدّها معتمدة/);
    expect(own?.en).toMatch(/will not treat silence as approval/);
  });
  it("keeps the 48-hour line for a client that is not regulated",
    async () => {
      const m = await remind(false);
      expect(m.en).toMatch(/treat it as approved at the 48-hour mark/);
    });
});
