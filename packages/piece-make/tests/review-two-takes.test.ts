// LEDGER 4k: two paid takes of a clip at most, through the whole make.
import { describe, expect, it } from "vitest";
import { makePiece, type Fault, type PictureMaker } from "../src";
import { PICTURE, refs, seams, SHORT, sheetOf, work } from "./kit";

const perClip = (calls: { shot: { id: string }; clip: number }[]) => {
  const n = new Map<string, number>();
  for (const c of calls) {
    const k = `${c.shot.id}:${c.clip}`;
    n.set(k, (n.get(k) ?? 0) + 1);
  }
  return Math.max(...n.values());
};

describe("no third paid take", () => {
  it("is refused when both takes of a clip fail", async () => {
    const faults: Record<string, Fault> = {};
    for (let n = 1; n <= 8; n += 1) faults[`nn-reel-2-s1:${n}`] = "size";
    const s = seams(SHORT, { faults });
    const r = await makePiece(SHORT, sheetOf(SHORT),
      refs(SHORT, work("third-take")), s);
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.stage).toBe("takes");
    expect(r.reason).toContain("none of 2 takes passed");
    expect(perClip(s.takes.calls)).toBe(2);
  });
  it("is not bought by a remake, whatever makes are asked", async () => {
    const s = seams(SHORT, { score: 3 });
    const r = await makePiece(SHORT, sheetOf(SHORT),
      refs(SHORT, work("remake-take"), { makes: 5 }), s);
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.stage).toBe("gate");
    expect(perClip(s.takes.calls)).toBe(2);
    expect(r.log.filter((l) => l.note.includes("making again")))
      .toHaveLength(1);
  });
  it("asks no third picture either", async () => {
    const s = seams(PICTURE, { score: 3 });
    let asked = 0;
    const pictures: PictureMaker = { picture: (q, dir) => {
      asked += 1; return s.pictures.picture(q, dir); } };
    const net = "instagram.feed-image";
    await makePiece(PICTURE, sheetOf(PICTURE, net), refs(PICTURE,
      work("third-picture"), { network: net, makes: 5 }, 1080, 1350),
    { ...s, pictures });
    expect(asked).toBe(2);
  });
});
