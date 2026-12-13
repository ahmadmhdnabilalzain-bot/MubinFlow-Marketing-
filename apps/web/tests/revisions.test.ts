import { describe, expect, it } from "vitest";
import { monthOfDue, shownPost } from "../src/server/data/revisions";
import type { PostView } from "../src/server/data/mine-types";

const post: PostView = { id: "p1", platform: "instagram", kind: "reel",
  words: "Cots that fold.", media: ["a.mp4"], dueAt: "2026-12-08T06:00:00Z",
  state: "ready", version: 1, returned: [] };

describe("previews of an unpaid month", () => {
  it("hides the film, the pictures and the caption", () => {
    const h = shownPost(post, false);
    expect(h).toMatchObject({ media: [], words: "", hidden: true });
    expect(h.id).toBe("p1");
  });
  it("shows the piece whole when the month is paid", () => {
    expect(shownPost(post, true)).toEqual(post);
  });
  it("names the Gulf month a piece is due in", () => {
    expect(monthOfDue("2026-12-31T21:00:00Z")).toBe("2027-01");
    expect(monthOfDue("2026-12-08T06:00:00Z")).toBe("2026-12");
  });
});
