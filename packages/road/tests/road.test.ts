import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { freshDb } from "../../host-prod/tests/kit";
import {
  accountBook, openSignup, openWorld, scriptedXVendor, type SignupWorld,
  type World,
} from "../src";

const START = "2026-12-07T05:00:00.000Z";
const acct = accountBook();
let w: World, s: SignupWorld;
let client = "", owner: { userId: string; name: string; role: string };
let session = "";
let followers = 120;
const x = scriptedXVendor(() => followers);

beforeAll(async () => {
  w = await openWorld({ db: await freshDb(), start: START,
    http: { x: x.http } });
  s = await openSignup(w);
});
afterAll(async () => { await w.stop(); });

describe("the road", () => {
  it("1. a client signs up with terms by version", async () => {
    const p = await s.flow.start("owner@example.test");
    if (!p.ok) throw new Error(p.message);
    expect((await s.flow.confirm(p.proof, s.proof.sent.at(-1)!.code)).ok)
      .toBe(true);
    const c = await s.flow.complete({ email: "owner@example.test",
      business: "Rimal Cafe", terms: s.texts.terms.version,
      privacy: s.texts.privacy.version });
    if (!c.ok) throw new Error(c.message);
    client = c.client; owner = { ...c.owner, role: "client-owner" };
    const terms = await w.ports.store.list(client, "terms");
    expect(terms.ok && terms.records.length).toBe(1);
    acct.add("Sign-up", "The client proved an e-mail, accepted the terms "
      + "by version and holds an account.", { client,
      terms: s.texts.terms.version });
  });
  it("2. the owner signs in and sets the business up", async () => {
    session = w.signIn(owner, client);
    const set = w.services.setup;
    const base = { session, client };
    const b = await set.saveBusiness({ ...base, names: { en: "Rimal Cafe",
      ar: "مقهى الرمال" }, sector: "cafe", languages: ["en", "ar"],
    where: "Dubai" });
    expect(b, JSON.stringify(b)).toMatchObject({ ok: true });
    const ct = await set.saveContentChoice({ ...base,
      choice: { mode: "boxes", kinds: ["image", "short-video"] } });
    expect(ct, JSON.stringify(ct)).toMatchObject({ ok: true });
    const bu = await set.saveBudgets({ ...base, contentCreating: "800.00",
      boostingAndOthers: "400.00", days: 30 });
    expect(bu, JSON.stringify(bu)).toMatchObject({ ok: true });
    const pl = await set.savePlatforms({ ...base, platforms: [
      { platform: "instagram", url: "https://instagram.example/rimal" },
      { platform: "x", url: "https://x.example/rimal" }] });
    expect(pl, JSON.stringify(pl)).toMatchObject({ ok: true });
    const si = await set.saveSilence({ ...base, hours: 48 });
    expect(si, JSON.stringify(si)).toMatchObject({ ok: true });
    acct.add("Set-up", "Business, content choice, the two sums, the "
      + "platforms and the silence rule were saved through the set-up "
      + "service.", { client });
  });
});

describe("the platforms", () => {
  it("3. the client links X through its sign-in", async () => {
    const si = (w.h.built.signIn as Record<string, any>)["x"];
    const redirect = "https://app.example.test/connect/x";
    const a = await si.address(client, { redirectUri: redirect });
    expect(a.ok, JSON.stringify(a)).toBe(true);
    const done = await si.complete(w.h.capabilities.link, client, {
      state: a.state, code: "CODE-123456", accountLabelData: "Rimal",
      consents: [{ wording: "Allow posting and reading my figures.",
        givenAt: w.time.iso() }] });
    expect(done.ok, JSON.stringify(done)).toBe(true);
    acct.add("Link X", "The client signed in with X; the host stored the "
      + "token sealed.", { client });
  });
  it("3b. the client links Instagram through Meta's sign-in", async () => {
    const si = (w.h.built.signIn as Record<string, any>)["meta"];
    const a = await si.address(client, { platform: "instagram",
      redirectUri: "https://app.example.test/connect/meta",
      seat: "seat-owner-1" });
    expect(a, JSON.stringify(a)).toMatchObject({ ok: true });
  });
});

afterAll(() => {
  console.log(acct.page("The road"));
});
