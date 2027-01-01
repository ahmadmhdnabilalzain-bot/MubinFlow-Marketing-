// An order's own chat keeps files for our team and notes their names in
// the turn: the client sees the files in their bubble, never the note.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { buildThread } from "../src/lib/thread";
import { sentApart } from "../src/lib/thread-files";

const at = "2026-12-10T09:01:00Z";
const turn = (text: string, from = "client") => ({ from: from as "client",
  text, at });

describe("files sent in an order's chat", () => {
  it("shows them by name beside the words, never the note", () => {
    const words = "Make it warmer.\n[files sent: oven.jpg, menu.pdf]";
    expect(sentApart(turn(words))).toEqual({ ...turn("Make it warmer."),
      files: ["oven.jpg", "menu.pdf"] });
    const [e] = buildThread({ messages: [], deliveries: [], notices: [],
      intake: null, adjust: [{ job: "j-1", open: true,
        turns: [turn(words)] }] });
    expect([e!.text.en, e!.files]).toEqual(["Make it warmer.",
      ["oven.jpg", "menu.pdf"]]);
  });

  it("stands alone with no words, and leaves other turns be", () => {
    expect(sentApart(turn("[files sent: oven.jpg]")))
      .toEqual({ ...turn(""), files: ["oven.jpg"] });
    for (const t of [turn("What is [files sent: x] for?"),
      turn("[files sent: x]", "agent")]) {
      expect(sentApart(t)).toBe(t);
    }
  });

  it("is what the scene and concept chats draw", async () => {
    const { SentFiles } = await import("../src/components/client/sent-files");
    expect(renderToStaticMarkup(<SentFiles names={["oven.jpg"]} />))
      .toContain('data-testid="sent-file"');
  });
});
