// The host's sources reach the chat only where the host has them.
import { describe, expect, it } from "vitest";
import { chatWeb } from "../src/server/chat-web";

describe("the chat's web sources on a host", () => {
  it("gives pictures everywhere, listing and search when made",
    async () => {
      const listing = async () => ({ ok: true as const, places: [],
        micros: 0 });
      const search = async () => ({ ok: true as const, results: [],
        micros: 0 });
      const bare = await chatWeb({ ports: { files: {} } } as never, "c");
      expect(Object.keys(bare)).toEqual(["pictures"]);
      const full = await chatWeb({ ports: { files: {} }, prod: { vendors: {
        web: { listing, searchFor: (c: string) =>
          c === "c" ? search : undefined } } } } as never, "c");
      expect(full.listing).toBe(listing);
      expect(full.search).toBe(search);
    });
});
