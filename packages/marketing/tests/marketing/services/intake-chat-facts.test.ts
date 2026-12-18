// LEDGER 4pt: the agent's mistakes seen live, each fixed in code. am-1:
// what the agent says about the files of a turn matches the record.
// am-2: a deliverable list never promises placeholders the client did
// not ask for.
import { describe, expect, it } from "vitest";
import {
  marketingDistinctFiles, marketingPlaceholderFaults, marketingTurnFiles,
  marketingUploadFaults,
} from "../../../src/marketing";
import {
  BRAND_NONE, BRIEF, CLIENT, GUARD, NEW_FLOOR, READBACK, chatRig,
} from "./intake-chat-kit";

const OPEN = { client: CLIENT, order: "o-1", service: "website" as const };
const ask = (say: string) => () => ({ say });
const shots = Array.from({ length: 8 }, (_, i) => ({
  name: `screen-${i + 1}.png`, bytes: new TextEncoder().encode(`s${i}`) }));

describe("am-1: the reply matches the record of the files", () => {
  it("am-1: the agent is given the exact files of the turn, and a "
    + "reply that miscounts is asked again once with the facts",
  async () => {
    const rig = await chatRig([ask("Hi"),
      ask("I have looked at all seven screenshots."),
      ask("I have read all 8 screenshots.")], [], { reader: true });
    await rig.chat.start(OPEN);
    const r = await rig.chat.upload(CLIENT, shots, "the app");
    if (!r.ok) throw new Error(r.message);
    const seen = rig.seen.at(-1)!;
    expect(seen.turnFiles).toHaveLength(8);
    expect(seen.turnFiles.every((f) => f.read)).toBe(true);
    expect(seen.notice).toMatch(/exactly 8 file\(s\); 8 read/);
    expect(r.say).toBe("I have read all 8 screenshots.");
  });
  it("am-1: a reply that says a read file did not read is refused",
    async () => {
      const rig = await chatRig([ask("Hi"),
        ask("The 32-pixel PNG favicon doesn't read."),
        ask("All three files read well.")], [], { reader: true });
      await rig.chat.start(OPEN);
      const r = await rig.chat.upload(CLIENT, [
        { name: "favicon.png", bytes: new TextEncoder().encode("f") },
        { name: "a.png", bytes: new TextEncoder().encode("a") },
        { name: "b.png", bytes: new TextEncoder().encode("b") }]);
      expect(r.ok && r.say).toBe("All three files read well.");
      expect(rig.seen.at(-1)!.notice).toMatch(/favicon.png did not read/);
    });
  it("am-1: a reply that says an unread file read is refused",
    async () => {
      const rig = await chatRig([ask("Hi"),
        ask("I have read menu.pdf, thank you."),
        ask("I could not read menu.pdf: please send it again.")]);
      await rig.chat.start(OPEN);
      const r = await rig.chat.upload(CLIENT, [{ name: "menu.pdf",
        bytes: new Uint8Array([1]) }]);
      expect(r.ok && r.say).toMatch(/could not read menu.pdf/);
      expect(rig.seen.at(-1)!.notice).toMatch(/menu.pdf was read, but/);
    });
  it("am-1: a second wrong reply is a coded refusal, never kept",
    async () => {
      const rig = await chatRig([ask("Hi"), ask("All seven screenshots."),
        ask("All seven screenshots, again.")], [], { reader: true });
      await rig.chat.start(OPEN);
      const r = await rig.chat.upload(CLIENT, shots);
      expect(r).toMatchObject({ ok: false, code: "reply-out-of-step" });
      const st = await rig.chat.state(CLIENT);
      const said = st.ok ? st.record.turns.map((t) => t.text).join() : "";
      expect(said).not.toMatch(/seven/);
    });
  it("am-1: a faithful reply passes at once", async () => {
    const rig = await chatRig([ask("Hi"),
      ask("Thanks, I read all 8 screenshots.")], [], { reader: true });
    await rig.chat.start(OPEN);
    const r = await rig.chat.upload(CLIENT, shots);
    expect(r.ok).toBe(true);
    expect(rig.seen).toHaveLength(2);
  });
  it("am-1: mixed files are checked one by one", () => {
    const f = [{ name: "favicon-32.png", read: true },
      { name: "deck.pdf", read: false }];
    expect(marketingUploadFaults("The favicon opens well, but deck.pdf "
      + "could not be read.", f, 2)).toEqual([]);
    expect(marketingUploadFaults("The favicon doesn't read.", f, 2))
      .toHaveLength(1);
    expect(marketingUploadFaults("I read deck.pdf.", f, 2)).toHaveLength(1);
    expect(marketingUploadFaults("Both of your 3 files.", f, 2))
      .toHaveLength(1);
    expect(marketingUploadFaults("Anything.", [], 0)).toEqual([]);
  });
});

describe("am-2: no placeholders the client did not ask for", () => {
  const list = ["1 landing page", "Placeholder copy and pictures"];
  const turn = () => ({ say: `Send? ${list.join(", ")}.`, floor:
    NEW_FLOOR, brief: BRIEF, brandSource: BRAND_NONE, ...GUARD,
    deliverables: list, ready: true });
  it("am-2: a list that promises placeholders is refused", async () => {
    const rig = await chatRig([ask("Business?"), turn,
      () => ({ say: `Fixed? ${READBACK}`, floor: NEW_FLOOR, brief: BRIEF,
        brandSource: BRAND_NONE, ...GUARD, ready: true })]);
    await rig.chat.start(OPEN);
    const r = await rig.chat.reply(CLIENT, "We have no copy or photos.");
    expect(rig.seen[2]!.notice).toMatch(/promises placeholders/);
    expect(r.ok && r.state.deliverables?.list).not.toContain(list[1]);
  });
  it("am-2: the client's own request for placeholders allows them",
    async () => {
      const rig = await chatRig([ask("Business?"), turn]);
      await rig.chat.start(OPEN);
      const r = await rig.chat.reply(CLIENT, "Use placeholder photos.");
      expect(r.ok && r.state.deliverables?.list).toContain(list[1]);
    });
  it("am-2: a file's own text does not count as the client's word",
    () => {
      const st = { turns: [{ from: "client", at: "x", text: "[the client "
        + "uploaded a.txt: placeholder text here]" }] };
      expect(marketingPlaceholderFaults(list, st as never)).toHaveLength(1);
    });
});

describe("am-4: a filed document matches the record of the uploads", () => {
  const SENT = /\b(?:upload(?:ed|s)?|sent|received)\b/i;
  const files = Array.from({ length: 8 }, (_, i) => ({
    name: `shot-${i + 1}.png`, read: true }));
  it("am-4: a count of uploaded screens is judged only in a sentence "
    + "that says they were sent", () => {
    expect(marketingUploadFaults("Nine demo screens uploaded.", files, 8,
      SENT)).toHaveLength(1);
    expect(marketingUploadFaults("Eight demo screens uploaded.", files, 8,
      SENT)).toEqual([]);
    expect(marketingUploadFaults("Plan 3 hero images per page.", files, 8,
      SENT)).toEqual([]);
    expect(marketingUploadFaults("Nine screens uploaded.", [], 0, SENT))
      .toHaveLength(1);
  });
});

describe("am-6: a file sent again is one file, read when any send was",
  () => {
    const at = "2026-12-18T09:00:00.000Z";
    const sends = [{ name: "favicon-32.png", read: false, at: "t1" },
      { name: "a.png", read: true, at: "t1" },
      { name: "favicon-32.png", read: true, at },
      { name: "favicon-32.png", read: true, at: "t3" }];
    it("am-6: the distinct files, read when any send of one was", () => {
      expect(marketingDistinctFiles(sends)).toEqual([
        { name: "favicon-32.png", read: true, at },
        { name: "a.png", read: true, at: "t1" }]);
    });
    it("am-6: the files of the turn carry the any-send read status",
      () => {
        const st = { turns: [{ from: "client", at,
          text: "x [the client uploaded favicon-32.png: it]" }],
        uploads: sends };
        expect(marketingTurnFiles(st as never)).toEqual([
          { name: "favicon-32.png", read: true }]);
      });
    it("am-6: a count of files is judged on the distinct files, a count "
      + "of uploads on the sends", () => {
      const f = marketingDistinctFiles(sends)
        .map((u) => ({ name: u.name, read: u.read }));
      const bad = (say: string) => marketingUploadFaults(say, f, 4,
        undefined, 2);
      expect(bad("You sent 4 uploads in all.")).toEqual([]);
      expect(bad("You sent 4 files.")).toHaveLength(1);
      expect(bad("The 2 files all read.")).toEqual([]);
      expect(bad("The favicon-32.png is unreadable.")).toHaveLength(1);
    });
  });

describe("am-25: a count of one kind of file is judged by its group", () => {
  const f = Array.from({ length: 14 }, (_, i) => ({
    name: `f${i}`, read: true }));
  const bad = (say: string, groups?: number[]) =>
    marketingUploadFaults(say, f, 14, /supplied/, 14, groups);
  it("am-25: a group size is accepted for files, not for uploads", () => {
    expect(bad("The client supplied 8 screenshots.")).toHaveLength(1);
    expect(bad("The client supplied 8 screenshots.", [8, 3]))
      .toEqual([]);
    expect(bad("The client supplied 12 screenshots.", [8, 3]))
      .toHaveLength(1);
    expect(bad("The client supplied 8 uploads.", [8, 3])).toHaveLength(1);
    expect(bad("The client supplied 14 files.", [8, 3])).toEqual([]);
  });
});
