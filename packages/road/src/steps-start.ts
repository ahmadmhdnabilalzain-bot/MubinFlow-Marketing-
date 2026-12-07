// Steps 1 to 3: sign-up, set-up, the platforms linked by sign-in.
import { expect } from "vitest";
import { capabilityRows } from "./open-client";
import type { Road } from "./road";

export async function signUp(r: Road) {
  const { s, w } = r;
  const p = await s.flow.start("owner@example.test");
  if (!p.ok) throw new Error(p.message);
  expect((await s.flow.confirm(p.proof, s.proof.sent.at(-1)!.code)).ok)
    .toBe(true);
  const c = await s.flow.complete({ email: "owner@example.test",
    business: "Rimal Cafe", terms: s.texts.terms.version,
    privacy: s.texts.privacy.version });
  if (!c.ok) throw new Error(c.message);
  r.client = c.client;
  r.owner = { ...c.owner, role: "client-owner" };
  const terms = await w.ports.store.list(r.client, "terms");
  expect(terms.ok && terms.records.length).toBe(1);
  r.acct.add("Sign-up", "The client proved an e-mail, accepted the "
    + "terms by version and holds an account.", { client: r.client,
    terms: s.texts.terms.version });
}

export async function setUp(r: Road) {
  r.session = r.w.signIn(r.owner!, r.client);
  const set = r.w.services.setup;
  const base = { session: r.session, client: r.client };
  const done = [
    await set.saveBusiness({ ...base, names: { en: "Rimal Cafe",
      ar: "مقهى الرمال" }, sector: "cafe", languages: ["en", "ar"],
    where: "Dubai" }),
    await set.saveContentChoice({ ...base, choice: { mode: "boxes",
      kinds: ["image", "short-video"] } }),
    await set.saveBudgets({ ...base, contentCreating: "800.00",
      boostingAndOthers: "400.00", days: 30 }),
    await set.savePlatforms({ ...base, platforms: [
      { platform: "instagram", url: "https://instagram.example/rimal" },
      { platform: "x", url: "https://x.example/rimal" }] }),
    await set.saveSilence({ ...base, hours: 48 })];
  for (const d of done) expect(d, JSON.stringify(d)).toMatchObject({
    ok: true });
  r.acct.add("Set-up", "Business, content choice, the two sums, the "
    + "platforms and the silence rule were saved through the set-up "
    + "service.", { client: r.client });
}

/** Links a platform through the connector's own sign-in. */
export async function linkBySignIn(r: Road, platform: "x" | "tiktok") {
  const si = (r.w.h.built.signIn as Record<string, any>)[platform];
  const a = await si.address(r.client, { redirectUri:
    `https://app.example.test/connect/${platform}` });
  expect(a.ok, JSON.stringify(a)).toBe(true);
  const done = await si.complete(r.w.h.capabilities.link, r.client, {
    state: a.state, code: "CODE-123456", accountLabelData: "Rimal",
    consents: [{ wording: "Allow posting and reading my figures.",
      givenAt: r.w.time.iso() }] });
  expect(done.ok, JSON.stringify(done)).toBe(true);
  const c = await r.w.ports.store.list(r.client, "connection");
  expect(c.ok && c.records.some((x) => x.record.platform === platform
    && x.record.state === "linked")).toBe(true);
  const before = await r.w.ports.store.list(r.client, "capability",
    (c) => c.platform === platform);
  // gap 8: a sign-in links inside the connector, past the port that
  // writes the capability rows
  expect(before.ok && before.records.length).toBe(0);
  const rows = await capabilityRows(r.w, r.client, platform);
  r.acct.add(`Link ${platform}`, `The client signed in with ${platform}; `
    + "the token is sealed in the database.", { client: r.client, rows },
  rows > 0 ? "host-prod's capability rows (written when a platform is "
    + "linked through the connector port) and the connectors' sign-in "
    + "(links inside the connector, past the port): a client who signs "
    + "in has no capability rows, so nothing is in scope" : undefined);
}
