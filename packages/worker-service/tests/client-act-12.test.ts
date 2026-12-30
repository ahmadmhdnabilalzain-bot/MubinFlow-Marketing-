// The client's own words while a change waits: they stand exactly, and
// what was asked before is still made. Stand-ins.
import { describe, expect, it } from "vitest";
import { AdsSilent } from "../src/ads-ports";
import { at, own, rig } from "./ads-kit";

const MINE = { en: "Warm bread", ar: "خبز دافئ" };
const setup = async () => {
  const r = rig();
  const net = { down: true, notes: [] as string[] };
  r.ports.preview.rewrite = async (_c, _o, old, note) => {
    if (net.down) throw new AdsSilent("no answer came.");
    net.notes.push(note);
    return { ...old, text: { en: "Writer's words", ar: "كلمات" },
      media: { kind: "image" as const, file: "files/c/blue.jpg" } };
  };
  await r.pay();
  r.st.linked = [own("meta"), own("tiktok")];
  await r.tick(at(0));
  const meta = async () => (await r.state()).creatives["cr-meta"]!;
  const open = async () => (await r.records.list<{ status: string }>(
    "senior-queue")).filter((x) => x.key.includes("ads-rewrite")
    && x.value.status === "open").length;
  const revise = (note: string, h: number) => r.act({ kind: "revise",
    creative: "cr-meta", note, at: at(h) });
  const edit = (h: number) => r.act({ kind: "edit", creative: "cr-meta",
    ...MINE, at: at(h) });
  return { r, net, meta, open, revise, edit };
};

describe("an own edit while a change waits", () => {
  it("keeps the note, the row and the client's words", async () => {
    const k = await setup();
    k.revise("use the blue photo", 1);
    for (let h = 1; h < 12; h++) await k.r.tick(at(h));
    k.edit(12); await k.r.tick(at(12));
    expect(await k.open()).toBe(1);
    expect((await k.meta()).status).toBe("rewriting");
    expect((await k.meta()).creative.text).toEqual(MINE);
    k.net.down = false;
    for (let h = 13; h < 40; h += 6) await k.r.tick(at(h));
    expect(k.net.notes).toHaveLength(1);
    expect(k.net.notes[0]).toContain("use the blue photo");
    expect(k.net.notes[0]).toContain("the client's own and stay");
    const c = await k.meta();
    expect(c.status).toBe("shown");
    expect(c.creative.text).toEqual(MINE);
    expect(c.creative.media?.file).toBe("files/c/blue.jpg");
    expect(await k.open()).toBe(0);
  });
  it("lets a later note ask for new words", async () => {
    const k = await setup();
    k.revise("warmer", 1); await k.r.tick(at(1));
    k.edit(2); await k.r.tick(at(2));
    k.revise("make it shorter", 3); await k.r.tick(at(3));
    k.net.down = false;
    for (let h = 4; h < 24; h += 2) await k.r.tick(at(h));
    expect(k.net.notes[0]).not.toContain("the client's own and stay");
    expect((await k.meta()).creative.text.en).toBe("Writer's words");
  });
});
