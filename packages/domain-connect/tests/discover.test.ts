import { describe, expect, it } from "vitest";
import { marketingDiscover } from "../src/discover";
import { doh, dohAnswer, fixture, lookupOf, scripted } from "./kit";

const SETTINGS = new Map([["godaddy", "https://domainconnect.api.godaddy.com"],
  ["cloudflare",
    "https://api.cloudflare.com/client/v4/dns/domainconnect"]]);

const run = (name: string, extra = {}, domain?: string) => {
  const f = fixture(name);
  return marketingDiscover(domain ?? f.domain, scripted(f, extra),
    lookupOf(f, extra));
};

describe("discovery from recorded answers", () => {
  it("finds a Domain Connect provider (GoDaddy)", async () => {
    const d = await run("godaddy");
    expect(d.provider.id).toBe("godaddy");
    expect(d.domainConnect.offered).toBe(true);
    expect(d.domainConnect.settings?.urlAPI).toBe(SETTINGS.get("godaddy"));
    expect(d.domainConnect.template).toBe("not-onboarded");
    expect(d.domainConnect.note).toMatch(/not onboarded/);
  });
  it("finds Cloudflare, whose settings sit under a path", async () => {
    const d = await run("cloudflare");
    expect(d.provider.id).toBe("cloudflare");
    expect(d.domainConnect.settings?.urlAPI).toBe(SETTINGS.get("cloudflare"));
    expect(d.nameServers.every((n) => n.endsWith("ns.cloudflare.com")))
      .toBe(true);
  });
  it("says what the chat offers now, and after our template", async () => {
    const g = await run("godaddy");
    expect(g.offer.now.map((o) => o.method))
      .toEqual(["delegate-invite", "guide"]);
    expect(g.offer.now[1]?.guide).toBe("godaddy");
    expect(g.offer.afterTemplate).toMatch(/Domain Connect: one link/);
    const c = await run("cloudflare");
    expect(c.offer.now.map((o) => o.method))
      .toEqual(["scoped-token", "guide"]);
    expect(c.offer.now[1]?.guide).toBe("cloudflare");
    const n = await run("neither");
    expect(n.offer.now).toHaveLength(1);
    expect(n.offer.now[0]?.guide).toMatch(/^guide needed for /);
    expect(n.offer.afterTemplate).toMatch(/no Domain Connect/);
  });
  it("a provider with neither says so, and is 'other'", async () => {
    const d = await run("neither");
    expect(d.provider.id).toBe("other");
    expect(d.domainConnect.offered).toBe(false);
    expect(d.domainConnect.note).toMatch(/no _domainconnect record/);
  });
  it("says 'supported' only when the provider has our template", async () => {
    const url = `${SETTINGS.get("godaddy")}/v2/domainTemplates/providers/`
      + "mubinflow.ae/services/site-host";
    const d = await run("godaddy", { [url]: { status: 200, body: "" } });
    expect(d.domainConnect.template).toBe("supported");
    expect(d.domainConnect.note).toBe("one link will do it");
  });
  it("walks up from a host name to the zone", async () => {
    const f = fixture("godaddy");
    const d = await run("godaddy", {}, `https://www.${f.domain}/page`);
    expect(d.zone).toBe(f.domain);
    expect(d.domain).toBe(`www.${f.domain}`);
  });
  it("a failed DNS request is an error, never an empty answer", async () => {
    const f = fixture("godaddy");
    const bad = { [doh(f.domain, "NS")]: { status: 500, body: "" } };
    await expect(run("godaddy", bad)).rejects.toThrow(/status 500/);
  });
  it("a name with no name servers anywhere is an error", async () => {
    await expect(run("neither", {}, "no-such-name-here.example"))
      .rejects.toThrow(/no name servers/);
  });
  it("a settings page that is not JSON is 'not offered'", async () => {
    const f = fixture("godaddy");
    const url = `${SETTINGS.get("godaddy")}/v2/${f.domain}/settings`;
    const d = await run("godaddy", { [url]: { status: 200, body: "<html>" } });
    expect(d.domainConnect.offered).toBe(false);
    expect(d.domainConnect.note).toMatch(/could not be read/);
  });
  it("reads a quoted, split TXT answer", async () => {
    const f = fixture("neither");
    const d = await run("neither", { [doh(`_domainconnect.${f.domain}`,
      "TXT")]: dohAnswer(16, '"a.example" "/dc"') });
    expect(d.domainConnect.note).toMatch(/settings (answered|could not)/);
  });
});
