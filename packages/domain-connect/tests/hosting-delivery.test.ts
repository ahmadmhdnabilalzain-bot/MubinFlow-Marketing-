// The PDF the runner makes at delivery: from what the client said in the
// order talk, with no invented server address (5cr, 5cw).
import { describe, expect, it } from "vitest";
import { marketingHostingPack } from "../src/hosting";
import { marketingDeliveryInput } from "../src/hosting-delivery";

const of = (answer?: string) => marketingDeliveryInput({
  client: "Al Noor Tailors", domain: "alnoortailors.ae",
  ...(answer === undefined ? {} : { answer }) });
const page = (answer?: string) => {
  const r = marketingHostingPack(of(answer), "en");
  if (!r.ok) throw new Error(r.refusal);
  return r.html.replace(/data:[^"')]+/g, "");
};

describe("the company the client named", () => {
  it("is read with its kind of web space", () => {
    expect(of("e& (Etisalat), cPanel")).toMatchObject({
      company: "e& (Etisalat)", files: "cpanel" });
    expect(of("Hostinger")).toMatchObject({ files: "hostinger" });
    expect(of("Cloudflare")).toMatchObject({ files: "cloudflare-pages" });
    expect(of("du")).toMatchObject({ company: "du", files: "other" });
    expect(of("a small firm in Ajman")).toMatchObject({ files: "other" });
  });

  it("is none yet when there is no answer or the answer says so", () => {
    for (const a of [undefined, "", "none yet", "Not yet.", "No",
      "I don't know", "none"]) {
      expect(of(a)).toMatchObject({ newSpace: true });
    }
  });
});

describe("the pages", () => {
  it("leave a blank for the server address, and invent none", () => {
    const html = page("e& (Etisalat), cPanel");
    expect(html).toContain("________");
    expect(html).not.toMatch(/\b\d{1,3}(\.\d{1,3}){3}\b/);
    expect(html).toContain("A server address is");
  });

  it("start with getting web space when there is none", () => {
    const html = page("none yet");
    const at = html.indexOf("Get your web space");
    expect(at).toBeGreaterThan(0);
    expect(at).toBeLessThan(html.indexOf("Before you start"));
    expect(html).not.toMatch(/Hostinger|Etisalat|GoDaddy|AEserver/);
  });

  it("say at the top to change nothing, and what old files are", () => {
    const html = page("GoDaddy, cPanel");
    const first = html.slice(0, html.indexOf("</section>"));
    expect(first).toContain("change nothing");
    expect(html).toContain("Old files are the website you have now.");
    expect(html).toContain("chat on your order page");
    expect(html).toContain("The compressed copy stays in that folder.");
  });
});
