// LEDGER 5dq: a contact the client did not call public never goes out,
// one test for each kind of published output. The refusal names the
// kind of contact and never the value.
import fs from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { marketingAllowedOf, marketingContactRefusal }
  from "@payroll/contract";
import { adsMaker } from "../src/ads-maker";
import type { ProdHost } from "../src/build";
import { sheetOfIntake } from "../src/logo-host";
import { deliveryGate } from "../src/publish-gate";
import { searchDoors } from "../src/search-doors";
import { publishSite } from "../src/site-publish";

const PUBLIC = "04 123 4567";
const PRIVATE = "050 999 8888";
const MAIL = "owner@private.example";
const allowed = Object.assign([PUBLIC, "hello@shop.example"],
  { known: [`Sara ${PRIVATE} ${MAIL}`] });
const PHONE_REFUSAL = "not published: it holds a phone number the "
  + "client did not call public";
const chat = { status: "handed-over",
  floor: { publicPhone: { value: PUBLIC },
    contact: { value: `Sara ${PRIVATE} ${MAIL}` } } };
const store = { get: async () => ({ ok: false }),
  list: async () => ({ ok: true, records: [{ record: chat }] }) };
const dir = () => fs.mkdtempSync(path.join(tmpdir(), "public-"));

const known = (...list: string[]) => Object.assign([], { known: list });

describe("the check itself", () => {
  it("takes its lists from confirmed chats and the account", () => {
    const got = marketingAllowedOf([chat], { email: "a@b.example" });
    expect([...got]).toEqual([PUBLIC]);
    expect(got.known).toContain("a@b.example");
    expect(marketingAllowedOf([{ ...chat, status: "open" }]).known)
      .toEqual([]);
  });
  it("names the kind and never the value", () => {
    for (const [text, kind] of [[`ring ${PRIVATE}`, "phone number"],
      [`write to ${MAIL}`, "e-mail address"]] as const) {
      const why = marketingContactRefusal([text], allowed)!;
      expect(why).toContain(kind);
      expect(why).not.toContain("999");
      expect(why).not.toContain("owner@");
    }
  });
});

describe("each kind of published output", () => {
  it("a page: the site is not published", () => {
    const order = dir(), builds = dir();
    fs.mkdirSync(path.join(order, "build", "en"), { recursive: true });
    fs.writeFileSync(path.join(order, "build", "en", "index.html"),
      `<a href="tel:${PRIVATE}">call</a>`);
    expect(() => publishSite(builds, "J1", order, allowed))
      .toThrow(PHONE_REFUSAL);
    expect(fs.readdirSync(builds)).toEqual([]);
  });

  it("an ad: the maker refuses its own creative", async () => {
    const make = adsMaker({ allowed: async () => allowed,
      ask: async () => JSON.stringify({ ads: [{ platform: "youtube",
        en: `Call ${PRIVATE}` }] }),
      form: async () => ({ client: "c1", goal: "visits", emirates:
        ["dubai"], languages: ["english"], accounts: {} }) as never,
      brief: async () => ({ business: "K", sector: "bakery",
        goals: "visits", tone: "warm" }) });
    await expect(make("c1", "o1",
      { platforms: [{ platform: "youtube" }] } as never))
      .rejects.toThrow(PHONE_REFUSAL);
  });

  it("a post: the connector is never called", async () => {
    let calls = 0;
    const inner = { publish: async () => { calls += 1;
      return { ok: true }; } };
    const gate = deliveryGate(inner as never, store as never);
    await expect(gate.publish({} as never, "c1", { post: {
      id: "p1", builtFrom: [], text: { en: `Ring ${PRIVATE}` } } } as never))
      .rejects.toThrow(PHONE_REFUSAL);
    expect(calls).toBe(0);
  });

  it("a logo sheet: a later private number does not get on", async () => {
    const floor = Object.fromEntries(Object.entries({ language: "English",
      names: "Demo", publicAddress: "Shop 1, Dubai", publicPhone: PUBLIC,
      publicEmail: "hello@shop.example", about: `Ring ${PRIVATE}`,
      services: "bread" }).map(([k, value]) => [k, { value }]));
    const h = { ports: { store: { get: async (_c: string, k: string) =>
      k === "signup-account" ? { ok: true, record: { email: MAIL,
        mobile: "+971509998888" } } : { ok: true,
        record: { floor, sector: "trade", uploads: [] } } },
    files: {} } } as unknown as ProdHost;
    await expect(sheetOfIntake(h, "c1")).rejects.toThrow(PHONE_REFUSAL);
  });

  it("a file: the search pack is not written", async () => {
    const out = dir();
    const ports = searchDoors({ out, ask: async () => "",
      publicOf: async () => allowed } as never);
    await expect(ports.store({ client: "c1", id: "o1" } as never,
      { "pack.md": `Mail ${MAIL}` })).rejects.toThrow("e-mail address");
    expect(fs.existsSync(path.join(out, "pack"))).toBe(false);
  });
});
