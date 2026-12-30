// While the client reads the video scripts, the month waits for them: the
// posts already made are not held by us, and no delay is of our making.
import { describe, expect, it } from "vitest";
import { ORDER_KINDS } from "../src/order-net";

const at = (d: number) => new Date(Date.parse("2026-01-05T00:00:00.000Z")
  + d * 86_400_000).toISOString();
const video = { id: "v1", status: "held", check: "script", scripting: {
  status: "open", openedAt: at(0), deadline: at(6) } };
const post = (check: string) => ({ id: "p1", status: "held", check });
const month = (...pieces: object[]) => ({ step: "approve", since: at(0),
  making: { paidAt: at(0), deadline: at(1) },
  scripts: { deadline: at(6) }, pieces });
const held = (rec: object, day: number) => ORDER_KINDS["social-order"]!
  .held(rec as never, Date.parse(at(day)));

describe("a month whose scripts are with the client", () => {
  it.each([2, 5, 6.5])("day %s: only the client is waited on", (day) => {
    expect(held(month(post("passed"), video), day))
      .toEqual({ stuck: [], client: at(0) });
  });
  it("a post of ours that is not made is still held by us", () => {
    expect(held(month(post("unprepared"), video), 2).stuck)
      .toEqual(["p1"]);
  });
  it("a made post is ours again once no script is with them", () => {
    const done = { ...video, check: "passed",
      scripting: { ...video.scripting, status: "approved" } };
    expect(held(month(post("passed"), done), 8).stuck).toContain("p1");
  });
});
