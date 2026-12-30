// The day the client is shown is the day the real scheduler books, one
// piece at a time and by the month (LEDGER 4wm, 4wr).
import { marketingAnswerAlarm } from "@payroll/marketing/marketing";
import { describe, expect, it } from "vitest";
import type { PieceState, SocialPiece } from "../src/social-order-types";
import { booked, C, DAYS } from "./booked-kit";
import { piece } from "./social-order-kit";

describe("the day shown is the day booked", () => {
  it.each([["one at a time", true], ["by the month", false]])(
    "%s, answered at once", async (_name, oneByOne) => {
      const t = await booked(oneByOne, 0);
      expect(Object.keys(t.day)).toHaveLength(3);
      expect(t.day).toEqual(t.shown);
    });

  it("one at a time, answered after the day has passed: one new day",
    async () => {
      const t = await booked(true, 24 * 10);
      expect(Object.keys(t.day)).toHaveLength(3);
      expect(t.day).toEqual(t.shown);
      // one line for each post whose time passed, and no new date before
      // the yes
      expect(t.moves).toEqual([]);
      expect(t.msgs.filter((m) => m.key.endsWith("/waits")))
        .toHaveLength(3);
    });
});

describe("by the month, one post held from day 0", () => {
  it("the rest are shown at the making deadline, and each still goes out "
    + "on its own day, the earliest too", async () => {
    const t = await booked(false, 0, { held: "p1" });
    expect(t.pieces[0].status).toBe("held");
    for (const id of ["p2", "p3"]) {
      expect(Date.parse(t.shownAt[id])).toBeLessThanOrEqual(
        Date.parse(t.deadline) + 6 * 3_600_000);
      expect(t.day[id]).toBe(t.shown[id]);
    }
    expect(t.moves).toEqual([]);
  });
});

describe("by the month, an animated post that will not render", () => {
  it("has one row like any held post, and goes out after go on", async () => {
    let fails = true;
    let asked = false;
    const t = await booked(false, 0, { setup: (s) => {
      const set = [1, 2, 3].map((i) => ({ ...piece(`p${i}`), ...(i === 2
        ? { kind: "reel", form: "motion", script: { en: "a", ar: "ب" } }
        : {}) }) as SocialPiece);
      s.facts.perPeriod = { static: 2, motion: 1 };
      s.ports.makePlan = async () => ({ ok: true, pieces: set });
      const film = async () => {
        if (fails) throw new Error("the render failed");
        return { ...set[1]!, files: ["p2.mp4"],
          film: { file: "p2.mp4", frames: 90 } };
      };
      s.ports.makeVideo = film;
      s.ports.remake = film;
    }, each: async (r, day) => {
      const p2 = (await r.state()).pieces.find(
        (p: PieceState) => p.id === "p2");
      if (day < 10 || asked || !p2?.talkHeld) return;
      asked = true;
      fails = false;
      expect(p2.talkHeld).toHaveLength(1);
      expect(await marketingAnswerAlarm((r.e as any).host.ports.store, C,
        "talk-held", p2.talkHeld[0].alarm, r.now(), "account-manager",
        { kind: "action", words: "Make it again.", goOn: true } as never))
        .toEqual({ ok: true });
    } });
    expect(asked).toBe(true);
    expect(t.pieces.map((p: PieceState) => p.status)).toEqual(["approved",
      "approved", "approved"]);
    expect(Object.keys(t.sched!.sent).sort()).toEqual(["p1", "p2", "p3"]);
    expect(t.sched!.reported?.sort()).toEqual(["p1", "p2", "p3"]);
  });
});

describe("a video whose seat gives no answer", () => {
  it.each(["noAnswer", "held", "account"])("is made when the seat is"
    + " back, no person asked: %s", async (mark) => {
    // a silence is no failed make: five of them hold nothing for good
    let asks = 0;
    const t = await booked(false, 0, { setup: (s) => {
      const set = [1, 2, 3].map((i) => ({ ...piece(`p${i}`), ...(i === 2
        ? { kind: "reel", form: "motion", script: { en: "a", ar: "ب" } }
        : {}) }) as SocialPiece);
      s.facts.perPeriod = { static: 2, motion: 1 };
      s.ports.makePlan = async () => ({ ok: true, pieces: set });
      s.ports.makeVideo = async () => {
        asks += 1;
        if (asks <= 5) {
          throw Object.assign(new Error("did not answer"), { [mark]: true });
        }
        return { ...set[1]!, files: ["p2.mp4"],
          film: { file: "p2.mp4", frames: 90 } };
      };
    } });
    expect(asks).toBe(6);
    const p2 = t.pieces.find((p: PieceState) => p.id === "p2");
    expect([p2.status, p2.talkHeld ?? []]).toEqual(["approved", []]);
    expect(t.sched!.reported?.sort()).toEqual(["p1", "p2", "p3"]);
  });
});

describe("by the month, a first day before the making deadline", () => {
  it("the wait ends in time: the earliest goes out on its own day",
    async () => {
      let first = "";
      let moved = false;
      const t = await booked(false, 0, { held: "p1", each: async (r) => {
        const rec = await r.state();
        if (moved || !rec.making) return;
        moved = true;
        // the makers' queue puts the deadline past the first post
        first = rec.pieces.map((p: PieceState) => p.publishAt!).sort()[1];
        rec.making.deadline = new Date(Date.parse(first) + 3 * 86_400_000)
          .toISOString();
        await r.rec.put("social-order", `${C}/o1`, rec);
      } });
      const p2 = t.pieces.find((p: PieceState) => p.publishAt === first);
      expect(p2?.status).toBe("approved");
      expect(Date.parse(p2.shownAt)).toBeLessThan(Date.parse(first));
      expect(t.moves).toEqual([]);
    });
});
