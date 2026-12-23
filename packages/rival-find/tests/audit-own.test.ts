import { describe, expect, it } from "vitest";
import { findRivals } from "../src/find";
import { findHandle } from "../src/instagram";

const site = { url: "https://x.ae", name: "Little Nest", text: "",
  links: [], categories: [] };

describe("who a rival is", () => {
  it("never lists the client's own site, however it is written",
    async () => {
      const r = await findRivals({ name: "N", host: "WWW.Nest.ae",
        categories: ["cribs"], productWords: [], country: "AE" },
      { now: new Date(0), search: { search: async () => [
        { url: "https://www.nest.ae/shop", title: "", snippet: "" }] },
      sites: { read: async () => undefined },
      instagram: { profile: async () => undefined,
        postsSince: async () => undefined } });
      expect(r.rejected).toEqual([]);
    });

  it("does not take a very short handle for the shop's", async () => {
    const got = await findHandle(site, { search: async () => [
      { url: "https://instagram.com/li", title: "", snippet: "" }] });
    expect(got.handle).toBeUndefined();
  });
});
