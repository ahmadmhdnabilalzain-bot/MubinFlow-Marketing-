import { describe, expect, it } from "vitest";
import { ownPictures, pictureOf } from "../src/order";
import { store } from "./kit";

describe("the client adjusts only their own order's pictures", () => {
  it("lists the pictures of the order, once each, no films", async () => {
    const r = await ownPictures(store(), "client-a", "job-1");
    expect(r.ok && r.pictures.map((p) => p.ref))
      .toEqual(["a/one.png", "a/two.jpg"]);
  });
  it("refuses another client's order", async () => {
    const r = await ownPictures(store(), "client-a", "job-9");
    expect(r).toMatchObject({ ok: false, code: "no-job" });
  });
  it("never shows another client's file", async () => {
    const r = await ownPictures(store(), "client-b", "job-9");
    expect(JSON.stringify(r)).not.toContain("a/one.png");
    const x = await pictureOf(store(), "client-a", "job-1", "b/secret.png");
    expect(x).toMatchObject({ ok: false, code: "not-yours" });
  });
  it("refuses a path that climbs out or is not a picture", async () => {
    const s = store();
    s.postMedia = async () => [["../b/secret.png", "a/clip.mp4"]];
    const r = await ownPictures(s, "client-a", "job-1");
    expect(r.ok && r.pictures).toEqual([]);
  });
});
