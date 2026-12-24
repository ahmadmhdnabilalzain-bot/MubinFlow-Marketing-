// The home's month of work over a real host: only the client's own
// shown pieces, in day order, with what waits marked.
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { businessOf, homeMonth, monthOfWorks, type Work }
  from "../src/server/data/home-month";
import { fileRecords } from "../src/server/social-test-kit";
import { CLIENT, jobWorld } from "./job-world";

const at = "2026-12-01T08:00:00Z";
const piece = (id: string, day: string, over: object = {}) => ({ id,
  kind: "post", platform: "instagram", day, time: "09:00",
  caption: { en: `caption ${id}` }, files: [`${id}.jpg`],
  standIn: false, status: "approved", shownAt: at, stage: "final",
  reminded: false, revised: 0, ...over });

let g: Awaited<ReturnType<typeof jobWorld>>;
let works: Work[];

beforeAll(async () => {
  g = await jobWorld({ business: "Loomwood Interiors" });
  const records = fileRecords(path.join(
    process.env["MARKETING_RUN_FOLDER"] as string, "service"));
  await records.put("social-order", `${CLIENT}/social`, {
    step: "review", since: at, pieces: [
      piece("p2", "2026-12-09", { kind: "reel", status: "waiting",
        files: ["p2.mp4", "p2.jpg"] }),
      piece("p1", "2026-12-03"),
      piece("unshown", "2026-12-05", { shownAt: undefined }),
      piece("film-only", "2026-12-06", { files: ["x.mp4"] })] });
  await records.put("social-order", "another-client/social", {
    step: "review", since: at, pieces: [piece("theirs", "2026-12-04")] });
  const r = await homeMonth(g.owner, CLIENT, []);
  if (!r.ok) throw new Error(r.message);
  works = r.value;
});

describe("the month on the client's home", () => {
  it("shows the client's own shown pictures, oldest day first", () => {
    expect(works.map((w) => w.key)).toEqual(["social/p1", "social/p2"]);
  });
  it("marks what waits and keeps each shape", () => {
    expect(works.map((w) => [w.shape, w.waits]))
      .toEqual([["post", false], ["film", true]]);
  });
  it("shows a film by its still picture", () => {
    expect(works[1]?.src)
      .toBe("/client/messages/piece/social/p2?n=1");
  });
  it("refuses another client's seat", async () => {
    const r = await homeMonth(g.owner, "another-client", []);
    expect(r.ok).toBe(false);
  });
  it("reads the business name from the sign-up", async () => {
    expect(await businessOf(g.owner, CLIENT)).toBe("Loomwood Interiors");
  });
  it("names the month of the newest piece", () => {
    expect(monthOfWorks("en", works)).toBe("December");
  });
});
