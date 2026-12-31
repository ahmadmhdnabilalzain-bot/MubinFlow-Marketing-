// What the logo makers need stands before payment (5dq): a list they
// could not use cannot be paid, and "none" closes a line the client
// has nothing for.
import { describe, expect, it } from "vitest";
import { marketingListMissing }
  from "../../../src/marketing/services/list-missing";
import { marketingIntakeOpen }
  from "../../../src/marketing/services/intake-lines";
import { readWhole, valueOf } from "./list-kit";
import { marketingBriefHash }
  from "../../../src/marketing/services/intake-chat-brief";
import { t9Rig } from "./t9-kit";

const AT = "2026-12-30T09:00:00.000Z";
const HASH = "b".repeat(64);
const SAID: Record<string, string> = { names: "Noor Oven",
  language: "english", pieces: "cards", publicPhone: "+971 4 555 0182",
  publicEmail: "hello@noor-oven.example", publicAddress: "Al Quoz 3, Dubai",
  about: "Slow bread.", services: "Bread, Catering" };

async function door(more: Record<string, string>) {
  const floor: Record<string, unknown> = {};
  const st: any = { client: "noor-oven", order: "o-1",
    service: "logo-identity", status: "confirmed", sector: "hospitality",
    scenario: null, turns: [], floor, benchmarks: [], brief: {},
    briefVersion: 1, uploads: [], study: null, ready: true,
    assetsMissing: { copy: false, photos: false, logo: false },
    deliverables: { list: ["x"], sha256: HASH, confirmedSha256: HASH,
      confirmedAt: AT }, confirmedAt: AT, startedAt: AT };
  const said = { ...SAID, ...more };
  const hold = (f: string) => {
    floor[f] = { value: said[f] ?? valueOf("logo-identity", f), at: AT,
      said: "0" };
  };
  Object.keys(said).forEach(hold);
  for (let n = 0; n < 4; n += 1) marketingIntakeOpen(st).forEach(hold);
  readWhole(st);
  st.briefYes = { order: "o-1", at: AT, by: "noor-oven",
    hash: marketingBriefHash(st) };
  const store = (await t9Rig({})).ports.store;
  const w = await store.create("noor-oven", "intake-chat", st);
  if (!w.ok) throw new Error(w.message);
  return marketingListMissing(store, "noor-oven", "logo-identity", "o-1");
}

describe("the logo facts stand before payment", () => {
  it("lets a whole list be paid", async () => {
    expect(await door({})).toEqual([]);
  });
  it("lets a client with no e-mail, phone or address pay", async () => {
    expect(await door({ publicEmail: "none", publicPhone: "none",
      publicAddress: "None." })).toEqual([]);
  });
  it.each([
    ["publicEmail", "none, we use WhatsApp", "public e-mail"],
    ["publicPhone", "ask at the counter", "public phone"],
    ["names", "نور", "name in English"],
    ["services", " , ", "list of your services"],
  ])("does not take payment on %s: %s", async (field, say, what) => {
    expect((await door({ [field]: say })).join(" | ")).toContain(what);
  });
  it("asks the Arabic name where Arabic is chosen", async () => {
    expect((await door({ language: "english, arabic" })).join(" | "))
      .toContain("name in Arabic");
  });
});
