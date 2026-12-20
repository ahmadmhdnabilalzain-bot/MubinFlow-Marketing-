import { describe, expect, it } from "vitest";
import {
  connectPath, DNS_HOLDERS, HOST_ANSWERS, HOSTS, type HostingAnswer,
} from "../src";

const ans = (o: Partial<HostingAnswer>): HostingAnswer => ({
  host: "other", registrar: "a registrar", dnsHolder: "unknown", ...o });

describe("the connect path of each answer", () => {
  it("Cloudflare: its adapter, one secret, DNS by API", () => {
    const p = connectPath(ans({ host: "cloudflare",
      dnsHolder: "cloudflare" }));
    expect(p.hostType).toBe("cloudflare");
    expect(p.dns).toEqual({ kind: "api", provider: "cloudflare" });
    expect(p.fallback).toBe(false);
    expect(p.asks.map((a) => a.fields).flat())
      .toEqual([...HOSTS.cloudflare.fields]);
  });
  it("cPanel host: the cPanel adapter and its fields only", () => {
    const p = connectPath(ans({ host: "cpanel" }));
    expect(p.hostType).toBe("cpanel");
    expect(p.asks[0]?.fields).toEqual([...HOSTS.cpanel.fields]);
    expect(p.asks[0]?.via).toBe("secure-form");
    expect(p.asks[0]?.purpose).toBe("site-host");
  });
  it("GoDaddy: asks for the DNS key only when it holds the DNS", () => {
    const api = connectPath(ans({ host: "godaddy", dnsHolder: "godaddy" }));
    expect(api.dns).toEqual({ kind: "api", provider: "godaddy" });
    expect(api.asks.some((a) => a.what.includes("GoDaddy API"))).toBe(true);
    const hand = connectPath(ans({ host: "godaddy",
      dnsHolder: "uae-registrar" }));
    expect(hand.asks.some((a) => a.what.includes("GoDaddy API")))
      .toBe(false);
  });
  it("a UAE registrar with no API: records by the client's hand", () => {
    const p = connectPath(ans({ host: "uae-registrar",
      dnsHolder: "uae-registrar" }));
    expect(p.dns).toEqual({ kind: "records", by: "client" });
    expect(p.asks.at(-1)?.via).toBe("client-hand");
  });
  it("an unknown host falls back to DNS records, no secret asked", () => {
    const p = connectPath(ans({ host: "other" }));
    expect(p.fallback).toBe(true);
    expect(p.hostType).toBeNull();
    expect(p.asks.every((a) => a.via === "client-hand")).toBe(true);
  });
  it("4qt: none yet is a zip, we never host and never buy", () => {
    const p = connectPath(ans({ host: "none-yet" }));
    expect(p.zip).toBe(true);
    expect(p.zipSteps.join(" ")).toContain("never host");
    expect(p.zipSteps.join(" ")).toContain("zip");
    expect(p.asks).toEqual([]);
    expect(p.hostType).toBeNull();
  });
  it("never asks for more than the path needs", () => {
    for (const host of HOST_ANSWERS) for (const dnsHolder of DNS_HOLDERS) {
      const p = connectPath(ans({ host, dnsHolder }));
      const secrets = p.asks.filter((a) => a.via === "secure-form");
      expect(secrets.length).toBeLessThanOrEqual(2);
      for (const a of p.asks) {
        expect(a.via === "secure-form").toBe(a.purpose === "site-host");
      }
    }
  });
});
