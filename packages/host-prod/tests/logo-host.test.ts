// What the real logo makers are given on this host: the sheet from the
// client's own intake and the rivals they uploaded (5be).
import { describe, expect, it } from "vitest";
import { marketingChatKey } from "@payroll/contract";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { logoAct, logoEvents, logoState, queuedMessages }
  from "@payroll/marketing-worker-service";
import { serviceHost } from "../src/service-host";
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
  // nothing of consent on record: nothing the client said refuses a file
  store: { list: async () => ({ ok: true, records: [] }),
    get: async (_c: string, kind: string, id: string) =>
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
      { name: "rival.png", ref: "f1", field: "rivalLogos",
        // looked at: a file never looked at goes to no road
        look: { privateData: false, face: false, child: false } },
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
    expect(said[0]!.en).toContain("Please reply");
    expect(said[0]!.en).not.toContain("sector");
    await h.close();
  }, 60_000);
});

describe("a fact the client gives on the thread", () => {
  it("fills the field the intake left empty", async () => {
    const { publicPhone: _p, ...rest } = floor;
    const h = hostWith({ floor: rest, sector: "hospitality" });
    expect(await sheetOfIntake(h, "cafe")).toMatchObject({ ok: false,
      missing: ["public phone"] });
    const got = await sheetOfIntake(h, "cafe", [
      { fact: "public phone", text: "+971 4 555 0182" }]);
    expect(got.ok && got.sheet["phones"]).toEqual(["+971 4 555 0182"]);
  });

  it("is asked one at a time, and the order waits for it", async () => {
    const h = await host(await freshDb());
    const records = pgRecords(h.db, h.time.iso);
    const jobs = fs.mkdtempSync(path.join(os.tmpdir(), "logo-host-"));
    const m = await hostLogoMakers(h, records, jobs);
    await m.routes(CLIENT, "l1", 1);
    await m.routes(CLIENT, "l1", 1);
    const events = await logoEvents(records).list(CLIENT, "l1");
    expect(events.filter((e) => e.kind === "facts-asked")).toHaveLength(1);
    await h.close();
  }, 60_000);
});

describe("the road from a missing fact to the sheet", () => {
  it("asks, takes the reply, and goes on by itself", async () => {
    const h = await host(await freshDb());
    const { publicPhone: _p, ...rest } = floor;
    const at = h.time.iso();
    const put = await h.ports.store.create(CLIENT, "intake-chat", {
      client: CLIENT, service: "logo-identity", order: "l1",
      status: "handed-over", sector: "hospitality", scenario: null,
      turns: [], brief: {}, briefVersion: 1, uploads: [], study: null,
      ready: true, startedAt: at, floor: Object.fromEntries(Object.entries(
        rest).map(([k, v]) => [k, { ...v, at }])) } as never);
    expect(put.ok, JSON.stringify(put)).toBe(true);
    const records = pgRecords(h.db, h.time.iso);
    const events = logoEvents(records);
    for (const kind of ["intake", "brief-confirmed", "paid"] as const) {
      await events.add(CLIENT, "l1", { kind, at });
    }
    const m = await hostLogoMakers(h, records,
      fs.mkdtempSync(path.join(os.tmpdir(), "logo-road-")));
    const step = async () =>
      logoState(await events.list(CLIENT, "l1"), h.time.iso()).step;
    expect(await m.routes(CLIENT, "l1", 1)).toMatchObject({ ok: false,
      message: "ask the client for: public phone" });
    expect(await step()).toBe("facts");
    expect(await logoAct({ records, host: serviceHost(h) } as never,
      events, CLIENT, "l1", { kind: "facts", text: "+971 4 555 0182" },
      at)).toEqual({ ok: true });
    expect(await step()).toBe("brief");
    // the sheet is whole now; the next step is not run here: it calls
    // the models
    const given = (await events.list(CLIENT, "l1"))
      .flatMap((e) => (e.kind === "facts-given" ? [e] : []));
    const made = await sheetOfIntake(h, CLIENT, given);
    expect(made.ok && made.sheet["phones"]).toEqual(["+971 4 555 0182"]);
    await h.close();
  }, 60_000);
});
