import { describe, expect, it } from "vitest";
import {
  MARKETING_SITE_LIMITS, MARKETING_TOOLS, MarketingSiteLookInput,
  MarketingSiteOutput, marketingSiteAddressCheck, marketingSiteIpPrivate,
  marketingSiteIsSocial, marketingSiteOwn,
} from "../src";

describe("marketingSiteIpPrivate", () => {
  it.each(["0.0.0.0", "10.1.1.1", "127.0.0.1", "169.254.169.254",
    "172.16.0.1", "172.31.255.255", "192.168.1.1", "100.64.0.1",
    "198.18.0.1", "224.0.0.1", "255.255.255.255", "::", "::1",
    "fe80::1", "fc00::1", "fd12::1", "ff02::1", "::ffff:10.0.0.1",
    "::ffff:7f00:1", "64:ff9b::a00:1", "2002:7f00:1::", "2001:db8::1",
    "not-an-ip", "1.2.3"])("%s is not public", (ip) => {
    expect(marketingSiteIpPrivate(ip)).toBe(true);
  });
  it.each(["8.8.8.8", "93.184.216.34", "172.32.0.1", "100.128.0.1",
    "2606:4700::1111", "2a00:1450:4001::1", "::ffff:8.8.8.8"])(
    "%s is public", (ip) => {
      expect(marketingSiteIpPrivate(ip)).toBe(false);
    });
});

describe("marketingSiteAddressCheck", () => {
  it("accepts a plain public address and gives its host", () => {
    expect(marketingSiteAddressCheck(" https://WWW.Bakery.example/a?b=1 "))
      .toEqual({ ok: true, url: "https://www.bakery.example/a?b=1",
        host: "www.bakery.example" });
  });
  it.each(["http://localhost/", "http://a.localhost/", "http://x.local/",
    "http://nas/", "http://[::1]:80/", "http://127.1/", "http://0x7f000001/",
    "http://017700000001/", "http://3232235777/", "ftp://a.example/",
    "file:///etc/passwd", "data:text/html,hi", "http://a:b@c.example/",
    "http://u@c.example/", "", "http://"])("refuses %j", (a) => {
    expect(marketingSiteAddressCheck(a).ok).toBe(false);
  });
});

describe("marketingSiteOwn", () => {
  const web = "https://bakery.example/";
  const links = ["https://insta.example/bakery"];
  it("is any page of the own site, with or without www", () => {
    for (const a of ["https://bakery.example/x", "http://www.bakery.example/"])
    {
      expect(marketingSiteOwn(a, web, links)).toBe(true);
    }
  });
  it("is a given link, and below it, and nothing near it", () => {
    expect(marketingSiteOwn("https://insta.example/bakery", web, links))
      .toBe(true);
    expect(marketingSiteOwn("https://insta.example/bakery/p/1", web, links))
      .toBe(true);
    expect(marketingSiteOwn("https://insta.example/bakeryx", web, links))
      .toBe(false);
    expect(marketingSiteOwn("https://insta.example/", web, links))
      .toBe(false);
  });
  it.each(["https://bakery.example.evil.example/",
    "https://evilbakery.example/", "https://sub.bakery.example/",
    "nonsense"])("%s is not the client's", (a) => {
    expect(marketingSiteOwn(a, web, links)).toBe(false);
  });
  it("is nothing when no site and no link were given", () => {
    expect(marketingSiteOwn("https://bakery.example/", null, [])).toBe(false);
  });
});

describe("site_look", () => {
  it("is one of the tools, and takes an address and a view only", () => {
    expect(Object.keys(MARKETING_TOOLS)).toContain("site_look");
    const ok = { address: "https://bakery.example/", view: "mobile" };
    expect(MarketingSiteLookInput.safeParse(ok).success).toBe(true);
    for (const bad of [{ ...ok, view: "tablet" }, { ...ok, cookie: "a" },
      { ...ok, client: "c" }, { view: "mobile" }]) {
      expect(MarketingSiteLookInput.safeParse(bad).success).toBe(false);
    }
  });
  it("limits what one look keeps", () => {
    expect(MARKETING_SITE_LIMITS.maxPictures).toBe(4);
    expect(MarketingSiteOutput.safeParse({ view: "desktop",
      pictures: [], pageHeightPx: 1, facts: {} }).success).toBe(false);
  });
});

describe("rivals", () => {
  it("have a smaller count of their own", () => {
    expect(MARKETING_SITE_LIMITS.rivalsPerTask).toBe(30);
    expect(MARKETING_SITE_LIMITS.rivalsPerTask)
      .toBeLessThan(MARKETING_SITE_LIMITS.perTask);
  });
  it.each(["https://www.instagram.com/x", "https://m.facebook.com/x",
    "https://x.com/a", "https://wa.me/971", "https://youtu.be/a"])(
    "%s is a social platform", (a) => {
      expect(marketingSiteIsSocial(a)).toBe(true);
    });
  it.each(["https://rayyan.example/", "https://notinstagram.com/",
    "https://instagram.com.evil.example/", "nonsense"])(
    "%s is not", (a) => {
      expect(marketingSiteIsSocial(a)).toBe(false);
    });
});
