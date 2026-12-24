import { describe, expect, it } from "vitest";
import { marketingAuthorise, marketingOpenGrant } from "../src/grant";
import { marketingDiscover } from "../src/discover";
import { NOW } from "./kit";

const C = "demo-bakery", D = "client-site.ae";

describe("the certificate step", () => {
  it("writes no mail record", () => {
    const g = marketingOpenGrant({ id: "g", client: C, jobNumber: "C-0003-J001",
      domain: D, provider: "p", method: "scoped-token",
      scope: ["certificate"] }, NOW);
    const r = marketingAuthorise(g, { kind: "certificate",
      name: `_dmarc.${D}`, recordType: "TXT", value: "v=DMARC1" }, NOW);
    expect(r.ok).toBe(false);
  });
});

describe("the Domain Connect record", () => {
  it("is followed to a public host only", async () => {
    for (const txt of ["127.0.0.1", "169.254.169.254/latest",
      "localhost:8080", "db.internal"]) {
      const asked: string[] = [];
      await marketingDiscover(D, async (r) => {
        asked.push(r.url);
        return { status: 404, headers: {}, body: new Uint8Array() };
      }, { ns: async () => ["ns1.example.net"], txt: async () => [txt],
        a: async () => [], cname: async () => [] });
      expect(asked, txt).toEqual([]);
    }
  });
});
