import { describe, expect, it } from "vitest";
import { marketingDiscover } from "../src/discover";
import { marketingRoute } from "../src/route";
import { marketingNewSigningKey } from "../src/sign";
import { fixture, lookupOf, NOW, scripted } from "./kit";

const GD = "https://domainconnect.api.godaddy.com/v2/domainTemplates/"
  + "providers/mubinflow.ae/services/site-host";
const input = async (name: string, extra = {}) => {
  const f = fixture(name);
  const discovery = await marketingDiscover(f.domain, scripted(f, extra),
    lookupOf(f, extra));
  return { discovery, records: { ip: "192.0.2.10", cname: "site.host.test" },
    inviteTo: "ops@agency.test",
    link: { settings: {}, redirectUri: "https://app.mubinflow.ae/back",
      now: NOW, validForMinutes: 30,
      signing: { privatePem: marketingNewSigningKey().privatePem } } };
};

describe("the route per provider", () => {
  it("uses one Domain Connect link once we are onboarded", async () => {
    const r = marketingRoute(await input("godaddy",
      { [GD]: { status: 200, body: "" } }));
    expect(r.method).toBe("domain-connect");
    expect(r.url).toMatch(/\/apply\?.*state=[0-9a-f]{32}/);
    expect(r.pending?.zone).toBe("thenationalnews.com");
  });
  it("falls back to the delegate invite until then (GoDaddy)", async () => {
    const r = marketingRoute(await input("godaddy"));
    expect(r.method).toBe("delegate-invite");
    expect(r.url).toBeUndefined();
    expect(r.steps.join(" ")).toContain("ops@agency.test");
  });
  it("gives Cloudflare a scoped token link, DNS edit only", async () => {
    const r = marketingRoute(await input("cloudflare"));
    expect(r.method).toBe("scoped-token");
    const u = new URL(r.url as string);
    expect(u.origin + u.pathname)
      .toBe("https://dash.cloudflare.com/profile/api-tokens");
    expect(JSON.parse(u.searchParams.get("permissionGroupKeys") as string))
      .toEqual([{ key: "dns", type: "edit" }]);
    expect(r.steps.join(" ")).toMatch(/end date/);
  });
  it("gives any other provider manual steps naming the records", async () => {
    const r = marketingRoute(await input("neither"));
    expect(r.method).toBe("manual-steps");
    const text = r.steps.join(" ");
    expect(text).toMatch(/Never send us your registrar password/);
    expect(text).toContain("192.0.2.10");
    expect(text).toContain("site.host.test");
  });
});
