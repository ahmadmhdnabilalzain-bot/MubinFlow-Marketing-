import { describe, expect, it } from "vitest";
import { marketingDiscover } from "../src/discover";

const D = "client-site.ae";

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
