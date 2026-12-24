// The store page is read only where robots.txt allows it.
import { describe, expect, it } from "vitest";
import { storePictures } from "../src";

const listing = "https://apps.apple.com/ae/app/x/id123";
const answer = JSON.stringify({ results: [{ screenshotUrls:
  ["https://pics.example/1.png", "https://pics.example/2.png"] }] });
const asked: string[] = [];
const get = async (u: string) => {
  asked.push(u);
  return { status: 200, body: Buffer.from(u.includes("lookup")
    ? answer : "picture") };
};

describe("store page and robots.txt", () => {
  it("reads nothing a robots rule closes", async () => {
    asked.length = 0;
    const got = await storePictures(listing, { get,
      allows: async (u) => !u.includes("lookup") });
    expect(got).toEqual({ ok: false,
      why: expect.stringMatching(/robots/) });
    expect(asked).toEqual([]);
  });

  it("asks Apple for the original size, not its thumbnail", async () => {
    const small = "https://pics.example/a.png/392x696bb.png";
    const got = await storePictures(listing, { allows: async () => true,
      get: async (u) => ({ status: 200, body: Buffer.from(
        u.includes("lookup") ? JSON.stringify({ results: [
          { screenshotUrls: [small] }] }) : "picture") }) });
    expect(got.ok && got.from)
      .toEqual(["https://pics.example/a.png/10000x10000bb.png"]);
  });

  it("leaves out a closed picture and keeps the rest", async () => {
    const got = await storePictures(listing, { get,
      allows: async (u) => !u.endsWith("2.png") });
    expect(got.ok && got.from).toEqual(["https://pics.example/1.png"]);
    expect(got.ok && got.pictures.length).toBe(1);
  });
});
