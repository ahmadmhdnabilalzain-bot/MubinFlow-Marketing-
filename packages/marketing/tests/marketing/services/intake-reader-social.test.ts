// The chat agent's browser and social profiles (LEDGER 5dq): business
// pages only, and one paid lookup a profile. The site and the figures
// source are stand-ins: nothing is fetched and nothing is paid.
import { describe, expect, it } from "vitest";
import {
  marketingBrowser,
} from "../../../src/marketing/services/intake-chat-browse";
import { t9Rig } from "./t9-kit";

async function rig() {
  const r = await t9Rig({});
  const paid: string[] = [], opened: string[] = [];
  const publicFigures = { ...r.ports.publicFigures,
    can: async () => true,
    account: async (_c: string, q: { handle: string }) => {
      paid.push(q.handle);
      return { ok: true, account: { followers: 1 } };
    } };
  const site = { ...r.ports.site,
    read: async (_c: string, q: { addresses: readonly string[] }) => {
      opened.push(q.addresses[0]!);
      return { ok: true, reads: [{ address: q.addresses[0]!,
        refused: "behind a sign-in" }] };
    } };
  const ports = { ...r.ports, site, publicFigures } as never;
  const b = marketingBrowser({ ports, client: "demo-bakery",
    order: "o1", given: ["linkedin.com/in/some-private-person",
      "instagram.com/shop", "instagram.com/shop?hl=en"] });
  return { b, paid, opened };
}

describe("the chat agent's browser and profiles", () => {
  it("neither opens nor looks up a person's profile", async () => {
    const { b, paid, opened } = await rig();
    await b.open("https://www.linkedin.com/in/some-private-person");
    expect(paid).toEqual([]);
    expect(opened).toEqual([]);
  });

  it("pays for one lookup of a profile however it is written",
    async () => {
      const { b, paid, opened } = await rig();
      for (const a of ["https://www.instagram.com/shop",
        "https://instagram.com/shop",
        "https://www.instagram.com/shop?hl=en"]) await b.open(a);
      expect(paid.length).toBeLessThanOrEqual(1);
      expect(opened.length).toBeLessThanOrEqual(1);
    });
});
