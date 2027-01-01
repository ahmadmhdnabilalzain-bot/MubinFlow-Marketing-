// The logo files line closes on one named file (LEDGER 5dq): the seat
// names it by its ref, or the client says a plain yes to "is this your
// logo?". Any other upload, or another line's file, is not the logo.
import { describe, expect, it } from "vitest";
import type { MarketingIntakeChatState } from "@payroll/contract";
import { marketingFloorOf }
  from "../../../src/marketing/services/intake-chat-floor";
import { marketingLinesMissing }
  from "../../../src/marketing/services/intake-lines";

const AT = "2026-12-07T09:00:00.000Z";
type St = MarketingIntakeChatState;
const up = (ref: string, name: string, more: object = {}) =>
  ({ ref, name, at: AT, read: true, summary: "seen", ...more });

/** A chat where `words` came with these uploads. */
const chat = (uploads: object[], words = "Here it is", floor = {}) =>
  ({ service: "website", sector: "food-drink", floor, uploads,
    benchmarks: [], turns: [
      { from: "agent", text: "Send me your logo.", at: AT },
      { from: "client", text: words, at: AT }] }) as never as St;

/** One turn of the seat, its result laid on the chat. */
function turn(st: St, floor: object[]) {
  const r = marketingFloorOf(st, { say: "", floor } as never, AT);
  return { ...r, st: { ...st, floor: r.floor, sentBack: r.sentBack,
    ...(r.askedLogo ? { askedLogo: r.askedLogo } : {}) } as St };
}
const logo = (file?: string) => ({ field: "logoFiles",
  value: "they sent it", ...(file ? { file } : {}) });
/** The client answers our last message. */
const says = (st: St, words: string) => ({ ...st, turns: [...st.turns,
  { from: "agent" as const, text: "Is this your logo?", at: AT },
  { from: "client" as const, text: words, at: AT }] }) as St;

describe("the file the seat names", () => {
  it.each(["logo.png", "logo.svg", "Logo.JPG", "mark.ai", "mark.eps",
    "mark.webp"])("closes the line: %s", (name) => {
    const r = turn(chat([up("u/1", name)]), [logo("u/1")]);
    expect(r.floor["logoFiles"]?.file).toBe("u/1");
    expect(marketingLinesMissing(r.st)).not.toContain("logoFiles");
  });
  it("closes on a PDF the client called their logo", () => {
    for (const words of ["This is our logo", "هذا شعارنا"]) {
      const r = turn(chat([up("u/1", "brand.pdf")], words),
        [logo("u/1")]);
      expect(r.floor["logoFiles"]?.file, words).toBe("u/1");
    }
  });
  it.each([
    ["a PDF nobody called a logo", "brand.pdf", "Our licence", {}],
    ["a document", "logo.docx", "Our logo", {}],
    ["a film", "logo.mp4", "Our logo", {}],
    ["a rival's logo", "logo.png", "Theirs", { field: "rivalLogos" }],
  ])("is not the logo: %s", (_n, name, words, more) => {
    const r = turn(chat([up("u/1", name, more)], words), [logo("u/1")]);
    expect(r.floor["logoFiles"]).toBeUndefined();
  });
  it("is not another line's file", () => {
    const st = chat([up("u/1", "licence.png")], "Licence",
      { licence: { value: "DED 4432", at: AT, said: "1", file: "u/1" } });
    expect(turn(st, [logo("u/1")]).floor["logoFiles"]).toBeUndefined();
  });
  it("is not a ref we do not hold", () => {
    const r = turn(chat([up("u/1", "logo.png")]), [logo("u/9")]);
    expect(r.floor["logoFiles"]).toBeUndefined();
  });
  it("is owed where the record holds only words", () => {
    const st = chat([up("u/1", "logo.png")], "x",
      { logoFiles: { value: "attached", at: AT, said: "1" } });
    expect(marketingLinesMissing(st)).toContain("logoFiles");
  });
});

describe("an unnamed or wrongly named file", () => {
  const unnamed = () =>
    turn(chat([up("u/1", "photo.png")]), [logo()]);
  it("is asked about, once", () => {
    const first = unnamed();
    expect(first.floor["logoFiles"]).toBeUndefined();
    expect(first.problems.join(" ")).toContain("is this your logo");
    expect(first.problems.join(" ")).toContain("photo.png");
    const again = turn(says(first.st, "It is our van"), [logo("u/9")]);
    expect(again.problems.join(" ")).not.toContain("is this your logo");
    // their reply is the closing read's: nothing is closed by it
    expect(again.floor["logoFiles"]?.toRead?.reply).toBe("It is our van");
  });
  it.each(["yes", "Yes.", "نعم", "صح", "correct"])(
    "closes on a plain %s", (words) => {
      const st = says(unnamed().st, words);
      // whether or not the seat records it
      expect(turn(st, []).floor["logoFiles"]?.file).toBe("u/1");
      expect(turn(st, [logo()]).floor["logoFiles"]?.file).toBe("u/1");
    });
  it.each(["no", "yes but not that one", "what?", "later"])(
    "waits for the closing read on %s", (words) => {
      const r = turn(says(unnamed().st, words), [logo()]);
      expect(r.floor["logoFiles"]?.toRead?.reply).toBe(words);
    });
  it("takes no yes to what we never asked", () => {
    const st = says(chat([up("u/1", "photo.png")]), "yes");
    expect(turn(st, []).floor["logoFiles"]).toBeUndefined();
  });
});
