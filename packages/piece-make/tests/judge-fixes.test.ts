// LEDGER 4oi: the beat gate's fixes reach the next make, and a clip's
// takes are bounded. Recorded seams; nothing is paid.
import { describe, expect, it } from "vitest";
import { coverShot, planShots } from "@payroll/marketing-spec-cost";
import { Ledger, makePiece, type Fault, type PictureMaker } from "../src";
import { Log } from "../src/log";
import { Stop } from "../src/run";
import { makeShot } from "../src/takes";
import { PICTURE, refs, seams, SET, SHORT, sheetOf, work } from "./kit";

const NET = "instagram.feed-image";

function spyPictures() {
  const s = seams(PICTURE, { score: 3 });
  const asked: { fixes?: readonly string[] }[] = [];
  const pictures: PictureMaker = { picture: (r, dir) => {
    asked.push(r); return s.pictures.picture(r, dir); } };
  return { s: { ...s, pictures }, asked };
}

describe("the gate's fixes go into the next make", () => {
  it("a refused make is made again, the makers given the fixes",
    async () => {
      const { s, asked } = spyPictures();
      const r = await makePiece(PICTURE, sheetOf(PICTURE, NET),
        refs(PICTURE, work("fixes-2"), { network: NET }, 1080, 1350), s);
      expect(r.ok).toBe(false);
      if (r.ok) return;
      expect(r.stage).toBe("gate");
      expect(asked).toHaveLength(2);
      expect(asked[0]!.fixes).toBeUndefined();
      expect(asked[1]!.fixes!.length).toBeGreaterThan(0);
      expect(asked[1]!.fixes).toEqual(r.fixes);
    });
  it("is made once when the refs allow one make", async () => {
    const { s, asked } = spyPictures();
    await makePiece(PICTURE, sheetOf(PICTURE, NET), refs(PICTURE,
      work("fixes-1"), { network: NET, makes: 1 }, 1080, 1350), s);
    expect(asked).toHaveLength(1);
  });
});

describe("the takes of a clip", () => {
  it("stop at the most asked for, with the reasons", async () => {
    const faults: Record<string, Fault> = {};
    for (let n = 1; n <= 10; n += 1) faults[`nn-reel-2-s1:${n}`] = "size";
    const s = seams(SHORT, { faults });
    const sheet = sheetOf(SHORT);
    const dir = work("takes-max");
    const shot = planShots(SHORT, 1080)[0]!;
    const ctx = { maker: s.takes, ledger: new Ledger(sheet.lines),
      log: new Log(), dir, width: 1080, height: 1920, fps: 30,
      rate: SET.rate, maxTakes: 1 };
    const err = await makeShot(ctx, shot).catch((e) => e);
    expect(err).toBeInstanceOf(Stop);
    expect((err as Stop).stage).toBe("takes");
    expect((err as Error).message).toContain("no more are asked for");
    expect((err as Stop).fixes.join()).toContain("wrong frame size");
    expect(s.takes.calls).toHaveLength(coverShot(shot, SET.rate).takes);
  });
});
