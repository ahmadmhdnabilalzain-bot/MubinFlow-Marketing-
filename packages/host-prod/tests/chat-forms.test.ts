// The order forms filled by the intake chat (LEDGER 5di, 5dp): the same
// checks and records as the form pages, so nothing is filled twice.
import { describe, expect, it } from "vitest";
import { chatFormsPort } from "../src/chat-forms";
import { readSearchForm, searchFormRecords } from "../src/search-form";
import {
  readSocialForm, socialChatPort, socialFormRecords,
} from "../src/social-form";
import { freshDb, host } from "./kit";

const prod = async () => host(await freshDb());
const SOCIAL = { platforms: [{ platform: "instagram", handle: "shop" }],
  goal: "enquiries", package: 1, languages: ["en"] };
const SEARCH = { site: "shop.ae", sector: "food", areas: ["dubai"],
  goals: ["calls"], languages: ["en"] };

describe("the forms the chat fills", () => {
  it("names what is wrong in an unfinished form", async () => {
    const port = chatFormsPort(await prod());
    expect(port.fault("organic-social", {})).toMatch(/platform/i);
    expect(port.fault("search-optimisation", { site: "shop.ae" }))
      .toMatch(/sector/);
    expect(port.fault("paid-social", {})).toMatch(/^platforms/);
    expect(port.fault("organic-social", SOCIAL)).toBeUndefined();
    expect(port.asks("website")).toBeUndefined();
    expect(port.asks("search-optimisation")).toContain("dubai");
  });
  it("asks for the ads package, which the pay door needs", async () => {
    const port = chatFormsPort(await prod());
    const form = { platforms: [{ platform: "meta", adAccount: null }],
      goal: "enquiries", emirates: ["dubai"], languages: ["english"],
      monthlyAdBudgetAed: 3000, tier: null,
      accounts: { "meta-page": "yes" },
      destination: { kind: "instant-form", pageId: "100200300",
        formId: "400500600", link: "https://shop.ae/enquire" } };
    expect(port.fault("paid-social", form)).toMatch(/^tier: /);
    expect(port.fault("paid-social", { ...form, tier: "start" }))
      .toBeUndefined();
    expect(port.asks("paid-social")).not.toContain("| null");
  });
  it("asks which language, or the work would stop to ask after paying",
    async () => {
      const port = chatFormsPort(await prod());
      const { languages: _l, ...without } = SOCIAL;
      expect(port.fault("organic-social", without))
        .toMatch(/^languages: /);
    });
  it("files the social form, with what the chat already heard",
    async () => {
      const h = await prod();
      const r = socialFormRecords(h)!;
      await socialChatPort(r).write("c", "o", { music: "calm" });
      const port = chatFormsPort(h);
      expect(await port.filed("c", "o", "organic-social")).toBe(false);
      expect(await port.file("c", "o", "organic-social", SOCIAL))
        .toEqual({ ok: true });
      expect((await readSocialForm(r, "c", "o"))?.answers.music)
        .toBe("calm");
      expect(await port.filed("c", "o", "organic-social")).toBe(true);
      // a client who changes their mind before paying: the latest stands
      await port.file("c", "o", "organic-social",
        { ...SOCIAL, goal: "followers" });
      expect(await readSocialForm(r, "c", "o")).toMatchObject(
        { goal: "followers", answers: { music: "calm" } });
    });
  it("files the search form, and refuses one that would not file",
    async () => {
      const h = await prod();
      const port = chatFormsPort(h);
      expect((await port.file("c", "o", "search-optimisation",
        { ...SEARCH, areas: ["paris"] })).ok).toBe(false);
      expect(await port.file("c", "o", "search-optimisation", SEARCH))
        .toEqual({ ok: true });
      expect(await readSearchForm(searchFormRecords(h)!, "c", "o"))
        .toMatchObject({ site: "https://shop.ae/", areas: ["dubai"] });
    });
  it("says a form the ads store refuses is refused", async () => {
    const h = await prod();
    const port = chatFormsPort(h);
    const form = { platforms: [{ platform: "meta", adAccount: null }],
      goal: "enquiries", emirates: ["dubai"], languages: ["english"],
      monthlyAdBudgetAed: 3000, tier: "start",
      accounts: { "meta-page": "yes" },
      destination: { kind: "instant-form", pageId: "100200300",
        formId: "400500600", link: "https://shop.ae/enquire" } };
    expect(await port.file("c", "o", "paid-social", form))
      .toEqual({ ok: true });
    // another client's order: the store refuses it
    expect(await port.file("d", "o", "paid-social", form)).toEqual(
      { ok: false, message: "this order is another client's" });
  });
});
