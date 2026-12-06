import { describe, expect, it, vi } from "vitest";
import { findChromium } from "../src/chromium";
import { makeGuard } from "../src/guard";
import { createSiteLook } from "../src/look";
import { files } from "./kit";

let answer: { address: string; family: number }[] = [
  { address: "10.0.0.5", family: 4 }];
vi.mock("node:dns/promises", () => ({
  lookup: async () => answer }));

const port = () => createSiteLook({ files: files(), seconds: 15 });
const look = (address: string, allowed = ["client.example.com"]) =>
  port().look("c1", { address, view: "desktop", allowed }) as Promise<any>;

describe("addresses a look refuses before it starts", () => {
  const refused = [
    "http://127.0.0.1:8080/", "http://localhost/", "http://[::1]/",
    "http://169.254.169.254/latest/meta-data/", "http://10.1.2.3/",
    "http://192.168.0.1/", "http://172.16.5.5/", "http://100.64.0.1/",
    "http://[::ffff:7f00:1]/", "http://[fe80::1]/", "http://[fd00::1]/",
    "http://2130706433/", "http://0x7f.1/", "http://0/",
    "http://printer.local/", "http://intranet/", "http://db.internal/",
    "ftp://client.example.com/", "file:///etc/passwd",
    "javascript:alert(1)", "http://user:pw@client.example.com/",
    "not an address",
  ];
  for (const a of refused) {
    it(`refuses ${a}`, async () => {
      const r = await look(a);
      expect(r.ok).toBe(false);
      expect(r.code).toBe("site-refused");
    });
  }
});

describe.skipIf(findChromium() === null)("a name that resolves badly",
  () => {
    it("refuses a name that resolves to a private address", async () => {
      answer = [{ address: "10.0.0.5", family: 4 }];
      const r = await look("https://client.example.com/");
      expect(r.ok).toBe(false);
      expect(r.code).toBe("site-refused");
      expect(r.message).toMatch(/private or local/);
    });
    it("refuses a name when any one of its answers is private",
      async () => {
        answer = [{ address: "93.184.216.34", family: 4 },
          { address: "127.0.0.1", family: 4 }];
        const r = await look("https://client.example.com/");
        expect(r.code).toBe("site-refused");
      });
    it("refuses a page of a host that is not the client's", async () => {
      answer = [{ address: "93.184.216.34", family: 4 }];
      const r = await look("https://other.example.org/");
      expect(r.code).toBe("site-refused");
      expect(r.message).toMatch(/own site/);
    });
  });

describe("the guard", () => {
  it("refuses an answer that came from a private address", () => {
    const g = makeGuard(["a.example.com"], {});
    expect(g.served("10.0.0.9")).toMatch(/private/);
    expect(g.served("::1")).toMatch(/private/);
    expect(g.served("93.184.216.34")).toBeNull();
  });
  it("lets only the allowed hosts be the page", async () => {
    answer = [{ address: "93.184.216.34", family: 4 }];
    const g = makeGuard(["a.example.com"], {});
    expect(await g.request("https://a.example.com/x", true)).toBeNull();
    expect(await g.request("https://b.example.com/", true))
      .toMatch(/own site/);
    expect(await g.request("https://b.example.com/x.png", false))
      .toBeNull();
  });
});
