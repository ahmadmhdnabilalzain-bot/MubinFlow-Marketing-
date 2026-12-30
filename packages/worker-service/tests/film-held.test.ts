// A film held for its parts: a test take judged to pass resumes it, once;
// and a piece that comes back from a change or a rework with such a film
// is held, never put to the senior seat as an error.
import { describe, expect, it } from "vitest";
import { MIX1, monthRig } from "./social-month-kit";

const HELD = { unprepared: true, error: "the take waits for its verdict" };

async function approved(video: (made: number) => object) {
  const r = monthRig({ mix: MIX1, firstDay: "2026-12-28", plan: true });
  let made = 0;
  const seen: string[] = [];
  r.ports.senior = async (_c, _o, p) => { seen.push(p.id);
    return { ok: true }; };
  r.ports.makeVideo = async (_c, _o, p) => {
    const film = p.id === "p9" ? video(++made) : { file: `${p.id}.mp4` };
    return { ...p, files: "error" in film ? [] : [`${p.id}.mp4`], film,
      standIn: false };
  };
  await r.tick();
  r.acts.push({ id: "a1", piece: "p9", kind: "script-approve", at: "" });
  r.hours(1); await r.tick();
  const piece = async () => (await r.state())!.pieces
    .find((p) => p.id === "p9")!;
  return { r, seen, piece, made: () => made };
}

describe("a film held for its parts", () => {
  it("is made again once when a take has passed", async () => {
    const o = await approved((n) => (n === 1 ? HELD
      : { file: "p9.mp4" }));
    expect((await o.piece()).check).toBe("unprepared");
    let passed = 0;
    o.r.ports.filmPassed = async () => passed;
    o.r.hours(1); await o.r.tick();
    expect(o.made()).toBe(1);
    passed = 1;
    o.r.hours(1); await o.r.tick();
    o.r.hours(1); await o.r.tick();
    expect(o.made()).toBe(2);
    expect((await o.piece()).check).toBe("passed");
  });

  it("that is still held after the verdict is not made for ever",
    async () => {
      const o = await approved(() => HELD);
      o.r.ports.filmPassed = async () => 1;
      for (let i = 0; i < 4; i++) { o.r.hours(1); await o.r.tick(); }
      expect(o.made()).toBe(2);
    });

  it("is held without asking the seat", async () => {
    const o = await approved(() => HELD);
    expect(o.seen).not.toContain("p9");
  });

  it("from a rework is held, and the seat is not asked again", async () => {
    let asked = 0;
    const r = monthRig({ mix: MIX1, firstDay: "2026-12-28", plan: true });
    r.ports.makeVideo = async (_c, _o, p) => ({ ...p, standIn: false,
      files: [`${p.id}.mp4`], film: { file: `${p.id}.mp4` } });
    r.ports.senior = async (_c, _o, p) => {
      if (p.id !== "p9") return { ok: true };
      asked++;
      return { ok: false, reasons: ["slower, please"] };
    };
    r.ports.repair = async (_c, _o, p) => ({ ...p, files: [],
      film: HELD });
    await r.tick();
    r.acts.push({ id: "a1", piece: "p9", kind: "script-approve", at: "" });
    r.hours(1); await r.tick();
    const p = (await r.state())!.pieces.find((x) => x.id === "p9")!;
    expect(p.check).toBe("unprepared");
    expect(p.reasons).toEqual([HELD.error]);
    expect(asked).toBe(1);
  });
});

describe("a client's change that needs parts", () => {
  it("is held and told, never thrown as an error", async () => {
    const r = monthRig({ mix: MIX1, firstDay: "2026-12-28", plan: true });
    r.ports.makeVideo = async (_c, _o, p) => ({ ...p, standIn: false,
      files: [`${p.id}.mp4`], film: { file: `${p.id}.mp4` } });
    r.ports.revise = async (_c, _o, p) => ({ ...p, film: HELD });
    await r.tick();
    r.acts.push({ id: "a1", piece: "p9", kind: "script-approve", at: "" });
    // every other script closes by silence, and the month is shown
    for (let i = 0; i < 20 && !(await r.state())!.making?.shownAt; i++) {
      r.hours(6); await r.tick();
    }
    r.acts.push({ id: "a2", piece: "p9", kind: "comment",
      text: "slower, please", at: "" });
    r.hours(1); await r.tick();
    r.hours(1); await r.tick();
    const p = (await r.state())!.pieces.find((x) => x.id === "p9")!;
    expect([p.status, p.request]).toEqual(["held", "slower, please"]);
    expect(p.check).toBe("unprepared");
    expect(p.reasons).toEqual([HELD.error]);
  });
});

describe("a film a shot of which looks made", () => {
  it("is held with one team row, over three days of ticks", async () => {
    const why = "shot s1 looks made: waxy skin (LEDGER 4zj)";
    const o = await approved(() => ({ unprepared: true, error: why }));
    for (let i = 0; i < 3; i++) { o.r.hours(25); await o.r.tick(); }
    // no talk row came with it, so the clock makes nothing again
    expect(o.made()).toBe(1);
    expect((await o.piece()).status).toBe("held");
    // one row, the film's own: it takes the answer and carries the reason
    expect((await o.piece()).talkHeld).toHaveLength(1);
    const row = await o.r.heldRow("p9");
    expect(row.subject).toContain("part-missing/p9");
    expect(row.figures).toContain(why);
    expect(row.closedAt).toBeUndefined();
  });
});
