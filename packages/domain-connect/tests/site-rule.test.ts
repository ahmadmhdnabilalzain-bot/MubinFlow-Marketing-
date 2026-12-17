// The two records and nothing else: the grant gate narrowed by the site
// rule (LEDGER 4mb). Each refusal is also a line of the change log.
import { describe, expect, it } from "vitest";
import { marketingOpenGrant, marketingRecordChange } from "../src";
import type { ChangeRequest } from "../src/grant";
import { marketingDiscover } from "../src/discover";
import { PROVIDERS, type ProviderId } from "../src/providers";
import { marketingRoute } from "../src/route";
import { marketingNewSigningKey } from "../src/sign";
import { marketingSiteChanges, marketingSiteRule } from "../src/site-rule";
import { fixture, hours, lookupOf, NOW, scripted } from "./kit";

const D = "client-site.ae";
const recs = { ip: "192.0.2.10", cname: "site.host.test" };
const rule = marketingSiteRule(D, recs);
const g = marketingOpenGrant({ id: "g-1", client: "acme-co",
  jobNumber: "C-0001-J001", domain: D, provider: "Cloudflare",
  method: "scoped-token", scope: ["records", "hosting"],
  validForHours: 24 }, NOW);
const ask = (c: ChangeRequest, at = hours(1)) =>
  marketingRecordChange([], g, c, at, rule);
const set = (o: Partial<ChangeRequest>): ChangeRequest => ({
  kind: "record-set", name: D, recordType: "A", value: recs.ip, ...o });

describe("the two wanted changes", () => {
  it("are A at the apex and CNAME at www, and both are allowed", () => {
    const w = marketingSiteChanges(D, recs);
    expect(w.map((c) => `${c.recordType} ${c.name} ${c.value}`)).toEqual([
      `A ${D} ${recs.ip}`, `CNAME www.${D} ${recs.cname}`]);
    for (const c of w) expect(ask(c).decision).toEqual({ ok: true });
  });
});

describe("everything else is refused and logged", () => {
  const refused: [string, ChangeRequest, RegExp][] = [
    ["mail: an MX record", set({ recordType: "MX", value: "mx.mail.test" }),
      /MX record type is not ours/],
    ["mail: SPF text", set({ recordType: "TXT",
      value: "v=spf1 include:x ~all" }), /TXT record type is not ours/],
    ["mail: DMARC name", set({ name: `_dmarc.${D}`, recordType: "CNAME",
      value: "x.test" }), /mail records are never touched/],
    ["a name outside the domain", set({ name: "other-site.ae" }),
      /outside/],
    ["another host for the apex A", set({ value: "203.0.113.9" }),
      /only A client-site\.ae and CNAME/],
    ["another target for www", set({ name: `www.${D}`,
      recordType: "CNAME", value: "evil.test" }), /only A client-site/],
    ["a sub-domain A record", set({ name: `shop.${D}` }), /only A/],
    ["a record removed", { kind: "record-remove", name: D,
      recordType: "A", value: recs.ip }, /only A/],
    ["a certificate step", { kind: "certificate", name: D,
      recordType: "TXT", value: "x" }, /no certificate scope/],
    ["an AAAA record", set({ recordType: "AAAA", value: "2001:db8::1" }),
      /only A/],
  ];
  it.each(refused)("%s", (_n, c, why) => {
    const r = ask(c);
    expect(r.decision.ok).toBe(false);
    expect(r.decision.ok ? "" : r.decision.refusal).toMatch(why);
    expect(r.log).toHaveLength(1);
    expect(r.log[0]).toMatchObject({ accepted: false });
  });
  it("an expired grant refuses even the wanted change", () => {
    const r = ask(marketingSiteChanges(D, recs)[0] as ChangeRequest,
      hours(25));
    expect(r.decision).toEqual({ ok: false, refusal: "the grant is expired" });
  });
});

// LEDGER 4mb: one link, or the provider's own grant, or plain steps,
// for each registrar: the client never pastes a password, the agent
// acts only where it holds a grant, and a route that does not act
// has a button for the client to say they are done.
describe("the connection route for each registrar", () => {
  const base = async (id: ProviderId) => {
    const f = fixture("neither");
    const d = await marketingDiscover(f.domain, scripted(f),
      lookupOf(f, {}));
    const provider = PROVIDERS.find((p) => p.id === id) ?? d.provider;
    return { discovery: { ...d, provider },
      records: { ip: "192.0.2.10", cname: "site.host.test" },
      inviteTo: "ops@agency.test",
      link: { settings: {}, redirectUri: "https://app.mubinflow.ae/back",
        now: NOW, validForMinutes: 30,
        signing: { privatePem: marketingNewSigningKey().privatePem } } };
  };
  const ids = [...PROVIDERS.map((p) => p.id), "other"] as ProviderId[];
  it.each(ids)("%s: no password is asked, the records are exact",
    async (id) => {
    const r = marketingRoute(await base(id));
    const text = r.steps.join(" ");
    const asks = text.split(".").filter((x) => /password/i.test(x)
      && !/never|do not/i.test(x));
    expect(asks).toEqual([]);
    if (r.agentActs) expect(r.confirm).toBeUndefined();
    else {
      expect(r.confirm).toBe("I have done this");
      const guided = /set-up guide/.test(text);
      if (!guided) {
        expect(text).toContain("192.0.2.10");
        expect(text).toContain("site.host.test");
      }
    }
    expect(r.guide).toBeTruthy();
  });
  it("every registrar of the list gets a route", () => {
    expect(ids.length).toBeGreaterThanOrEqual(7);
  });
});
