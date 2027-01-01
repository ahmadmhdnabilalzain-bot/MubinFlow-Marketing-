// A file the client sends shows in their own bubble, by its name from
// the kept file record, with or without words, in old chats too.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Thread } from "../src/components/client/thread";
import { buildThread, type ThreadInput } from "../src/lib/thread";

const T = (n: number) => `2026-12-10T09:0${n}:00Z`;
const note = (names: string) => `[the client sent: ${names}]`;
const thread = (turns: NonNullable<ThreadInput["intake"]>["turns"],
  uploads: { name: string; at: string }[]) => buildThread({ adjust: [],
  messages: [], deliveries: [], notices: [],
  intake: { status: "open", turns, uploads } });
const shown = (e: ReturnType<typeof thread>) =>
  e.map((x) => [x.from, x.text.en, x.files ?? []]);

describe("a sent file in the thread", () => {
  it("stands with the words it came with, once", () => {
    expect(shown(thread([
      { from: "client", text: "Our logo.", at: T(1) },
      { from: "client", text: note("x"), at: T(1), event: true },
      { from: "agent", text: "Got it.", at: T(2) }],
    [{ name: "logo.svg", at: T(1) }, { name: "menu.pdf", at: T(1) }])))
      .toEqual([["you", "Our logo.", ["logo.svg", "menu.pdf"]],
        ["agent", "Got it.", []]]);
  });

  it("has its own bubble when it came with no words", () => {
    expect(shown(thread([
      { from: "agent", text: "Send it.", at: T(0) },
      { from: "client", text: note("x"), at: T(1), event: true },
      { from: "agent", text: "Got it.", at: T(2) }],
    [{ name: "logo.svg", at: T(1) }])))
      .toEqual([["agent", "Send it.", []], ["you", "", ["logo.svg"]],
        ["agent", "Got it.", []]]);
  });

  it("is named by the record in an old chat, never the note", () => {
    expect(shown(thread([
      { from: "client", text: note("old-name"), at: T(1) },
      { from: "agent", text: "Got it.", at: T(2) }],
    [{ name: "logo.svg", at: T(1) }])))
      .toEqual([["you", "", ["logo.svg"]], ["agent", "Got it.", []]]);
  });

  it("shows where an old chat kept no note at all", () => {
    expect(shown(thread([
      { from: "agent", text: "Send it.", at: T(0) },
      { from: "agent", text: "Got it.", at: T(3) }],
    [{ name: "logo.svg", at: T(1) }])))
      .toEqual([["agent", "Send it.", []], ["you", "", ["logo.svg"]],
        ["agent", "Got it.", []]]);
  });

  it("is drawn as a row inside the client's bubble", () => {
    const entries = thread([{ from: "client", text: note("x"),
      at: T(1), event: true }], [{ name: "logo.svg", at: T(1) }]);
    const html = renderToStaticMarkup(<Thread entries={entries} lang="ar"
      t={{ kind: {}, from: {}, fresh: "", open: "", job: String,
        download: { website: "", files: "" }, meta: String }} />);
    expect(html).toMatch(/data-testid="sent-file".*logo\.svg/);
    expect(html).not.toContain("the client sent");
  });
});
