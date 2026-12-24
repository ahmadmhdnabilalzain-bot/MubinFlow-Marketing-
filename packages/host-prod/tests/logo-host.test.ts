// What the real logo makers are given on this host: the sheet from the
// client's own intake and the rivals they uploaded (5be).
import { describe, expect, it } from "vitest";
import { marketingChatKey } from "@payroll/contract";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { queuedMessages } from "@payroll/marketing-worker-service";
import { hostLogoMakers, sheetOfIntake } from "../src/logo-host";
import { pgRecords } from "../src/kv";
import { CLIENT, freshDb, host } from "./kit";

const floor = Object.fromEntries(Object.entries({
  contact: "Salma, owner", names: "Zaytoon / زيتون", language: "both",
  publicAddress: "Al Quoz 3, Dubai", publicPhone: "+971 4 555 0182",
  publicEmail: "hello@zaytoon-cafe-dubai.com",
  about: "Coffee.", services: "Coffee",
  feel: "warm", offer: "Coffee", goal: "warm", whyUs: "beans",
}).map(([k, value]) => [k, { value }]));

const hostWith = (chat: unknown) => ({ ports: {
  store: { get: async (_c: string, kind: string, id: string) =>
    kind === "intake-chat" && id === marketingChatKey("cafe",
      "logo-identity") && chat ? { ok: true, record: chat }
      : { ok: false } },
  files: { read: async (_c: string, ref: string) => ref === "f1"
    ? { ok: true, bytes: new Uint8Array([1]) } : { ok: false,
      message: "gone" } } } }) as never;

const chat = (uploads: unknown[]) => ({ floor, sector: "hospitality",
  confirmedAt: "2026-12-24T03:00:00Z", uploads });

describe("the makers' facts on the host", () => {
  it("come from the intake, with the rival logos", async () => {
    const got = await sheetOfIntake(hostWith(chat([
      { name: "rival.png", ref: "f1", field: "rivalLogos" },
      { name: "menu.pdf", ref: "f2" }])), "cafe");
    expect(got.ok).toBe(true);
    if (got.ok) {
      expect(got.sheet["tradeName"]).toEqual({ en: "Zaytoon",
        ar: "زيتون" });
      expect(got.rivals.map((r) => r.name)).toEqual(["rival.png"]);
    }
  });

  it("fail loudly when a rival's file cannot be read", async () => {
    await expect(sheetOfIntake(hostWith(chat([
      { name: "rival.png", ref: "zz", field: "rivalLogos" }])), "cafe"))
      .rejects.toThrow(/rival.png.*gone/);
  });

  it("ask for the facts when there is no intake", async () => {
    const got = await sheetOfIntake(hostWith(undefined), "cafe");
    expect(got.ok).toBe(false);
  });
});

describe("facts the intake does not hold", () => {
  it("are asked of the client once, in plain words", async () => {
    const h = await host(await freshDb());
    const records = pgRecords(h.db, h.time.iso);
    const jobs = fs.mkdtempSync(path.join(os.tmpdir(), "logo-host-"));
    const m = await hostLogoMakers(h, records, jobs);
    expect(await m.routes(CLIENT, "l1", 1)).toMatchObject({ ok: false });
    await m.routes(CLIENT, "l1", 1);
    const said = await queuedMessages(records, CLIENT);
    expect(said).toHaveLength(1);
    expect(said[0]!.en).toContain("your public email");
    expect(said[0]!.en).not.toContain("sector");
    await h.close();
  }, 60_000);
});
