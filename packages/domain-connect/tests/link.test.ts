import { describe, expect, it } from "vitest";
import {
  marketingCheckReturn, marketingGrantLink, type LinkContext,
} from "../src/link";
import { MARKETING_TEMPLATE as T } from "../src/template";
import { marketingNewSigningKey, marketingVerifyLink } from "../src/sign";
import { NOW } from "./kit";

const KEY = marketingNewSigningKey();

const ctx = (o: Partial<LinkContext> = {}): LinkContext => ({
  settings: { urlSyncUX: "https://dcc.example.test/" },
  redirectUri: "https://app.mubinflow.ae/domain/back", now: NOW,
  validForMinutes: 60, signing: { privatePem: KEY.privatePem }, ...o });
const P = { ip: "192.0.2.10", cname: "site.host.example" };
const make = (o: Partial<LinkContext> = {}) =>
  marketingGrantLink("client-site.ae", T, P, ctx(o));
const back = (q: string) => `https://app.mubinflow.ae/domain/back?${q}`;

describe("the apply link", () => {
  it("follows the spec's path and carries every parameter", () => {
    const { url, pending } = make({ host: "shop" });
    const u = new URL(url);
    expect(u.origin + u.pathname).toBe("https://dcc.example.test/v2/"
      + "domainTemplates/providers/mubinflow.ae/services/site-host/apply");
    const q = Object.fromEntries(u.searchParams);
    expect(q.key).toBe("_dcpubkeyv1");
    delete q.sig;
    delete q.key;
    expect(q).toEqual({
      domain: "client-site.ae", host: "shop", state: pending.state,
      redirect_uri: "https://app.mubinflow.ae/domain/back", ...P });
  });
  it("is signed, and the signature breaks if the link is changed", () => {
    const { url } = make();
    expect(marketingVerifyLink(url, KEY.publicPem)).toBe(true);
    expect(marketingVerifyLink(url.replace("192.0.2.10", "192.0.2.99"),
      KEY.publicPem)).toBe(false);
    expect(marketingVerifyLink(url, marketingNewSigningKey().publicPem))
      .toBe(false);
  });
  it("refuses to build a link that is not signed", () => {
    expect(() => make({ signing: undefined as never })).toThrow(/signed/);
  });
  it("always carries a state, fresh each time", () => {
    const a = make();
    const b = make();
    expect(new URL(a.url).searchParams.get("state")).toMatch(/^[0-9a-f]{32}$/);
    expect(a.pending.state).not.toBe(b.pending.state);
  });
  it("refuses variables the template does not take, or lacks", () => {
    expect(() => marketingGrantLink("a.ae", T, { ip: "1.1.1.1" }, ctx()))
      .toThrow(/exactly/);
    expect(() => marketingGrantLink("a.ae", T, { ...P, mx: "x" }, ctx()))
      .toThrow(/exactly/);
  });
  it("refuses a return address outside the template's domain", () => {
    expect(() => make({ redirectUri: "https://evil.example/back" }))
      .toThrow(/outside/);
    expect(() => make({ redirectUri: "https://mubinflow.ae.evil.test/b" }))
      .toThrow(/outside/);
  });
  it("refuses a provider with no https synchronous flow", () => {
    expect(() => make({ settings: {} })).toThrow(/no https/);
    expect(() => make({ settings: { urlSyncUX: "http://x.test" } }))
      .toThrow(/no https/);
  });
});

describe("the return check", () => {
  const { pending } = make();
  const good = back(`state=${pending.state}`);
  const later = (m: number) => new Date(NOW.getTime() + m * 60_000);

  it("accepts the state we issued, once", () => {
    const r = marketingCheckReturn(pending, good, later(5));
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.pending.usedAt).toBe(later(5).toISOString());
      expect(marketingCheckReturn(r.pending, good, later(6)))
        .toEqual({ ok: false, reason: "already-used" });
    }
  });
  it.each([
    ["no state", back(""), "no-state"],
    ["another state", back("state=" + "0".repeat(32)), "state-mismatch"],
    ["a provider error", back(`state=${pending.state}&error=access_denied`),
      "declined"],
    ["another address", `https://app.mubinflow.ae/other?state=${pending.state}`,
      "wrong-address"],
  ])("refuses %s", (_n, url, reason) => {
    expect(marketingCheckReturn(pending, url, later(5)))
      .toEqual({ ok: false, reason });
  });
  it("refuses a late return", () => {
    expect(marketingCheckReturn(pending, good, later(61)))
      .toEqual({ ok: false, reason: "expired" });
  });
});
