// A film that fails must never reach the client as its cover picture:
// the real order steps, with a seat that says yes to everything.
import { describe, expect, it } from "vitest";
import type { PieceFilm, SocialPiece } from "../src/social-order-types";
import { piece, rig, stub } from "./social-order-kit";

const video = (film?: PieceFilm): SocialPiece => ({ ...piece("p1"),
  kind: "reel", form: "cinematic", ...(film ? { film } : {}),
  files: [...(film?.file ? [film.file] : []), "p1.png"] });

const ENDS: [string, SocialPiece][] = [
  ["thrown", video({ error: "the render stopped: out of memory" })],
  ["held for a person", video({ error: "held: a person must answer" })],
  ["unreadable", video({ error: "the kept file cannot be read" })],
  ["stopped", video({ error: "stopped by our team" })],
  ["empty", video({ file: "p1.mp4", frames: 0, lengthMs: 0 })],
  ["no film at all", video()],
  ["a file named and not among the files",
    { ...video({ file: "p1.mp4" }), files: ["p1.png"] }],
  ["a voice film whose speech failed", video({ file: "p1.mp4",
    frames: 90, steps: { dialogue: { made: {
      error: "the voice was not made" } } } })],
  ["a carousel with a slide missing", { ...piece("p1"), kind: "carousel",
    form: "carousel", design: { slides: 3 }, files: ["p1.png",
      "p1-2.png"] }],
  ["a carousel of its cover alone", { ...piece("p1"), kind: "carousel",
    form: "carousel", design: {} }],
];

async function run(made: SocialPiece, days = 4) {
  const s = stub({}, { count: 1, perPeriod: {} });
  s.ports.makeSet = async () => ({ ok: true, pieces: [made] });
  const r = rig(s);
  for (let day = 0; day < days; day += 1) {
    await r.tick();
    r.hours(25);
  }
  return { s, r, order: (await r.state())! };
}

describe.each(ENDS)("a piece whose making ended: %s", (_name, made) => {
  it("is held with one Account Manager row and never shown", async () => {
    const { s, r, order } = await run(made);
    const p = order.pieces[0];
    expect([p.status, p.check]).toEqual(["held", "returned"]);
    expect(s.calls.senior).toBe(0);
    expect(s.calls.deliver).toBe(0);
    const rows = (await r.rec.list("senior-queue"))
      .map((x: any) => x.value ?? x)
      .filter((x: any) => x.kind === "piece-held");
    expect(rows.map((x: any) => x.seat)).toEqual(["account-manager"]);
    expect(JSON.stringify(rows)).toMatch(made.kind === "reel"
      ? /film is not there|spoken take is not there/ : /slide/);
  });
});

describe("a whole film", () => {
  it("is judged and shown as before", async () => {
    const { s, order } = await run(video({ file: "p1.mp4", frames: 90 }));
    expect([s.calls.senior, order.pieces[0].check]).toEqual([1, "passed"]);
  });
});

describe("the delivery door itself", () => {
  it.each([["whole", true, 1], ["its video gone", false, 0]] as const)(
    "a film approved and %s", async (_n, keep, sent) => {
      const { s, r, order } = await run(video({ file: "p1.mp4",
        frames: 90 }), 1);
      const p = order.pieces[0];
      await r.rec.put("social-order", "demo-bakery/o1", { ...order,
        pieces: [{ ...p,
          status: "approved", ...(keep ? {} : { film: undefined,
            files: ["p1.png"] }) }] });
      s.calls.deliver = 0;
      // no mix sold, so the month's count says nothing: the door alone
      delete s.facts.perPeriod;
      r.hours(1);
      await r.tick();
      expect(s.calls.deliver).toBe(sent);
    });
});

describe("an order whose film never came, by the order's own steps", () => {
  it("delivers nothing on one row; the film on file, delivers once",
    async () => {
      const { s, r, order } = await run(video({ error: "no render" }), 6);
      const rows = async () => (await r.rec.list("senior-queue"))
        .map((x: any) => x.value ?? x)
        .filter((x: any) => x.kind === "piece-held");
      expect([s.calls.deliver, (await rows()).length]).toEqual([0, 1]);
      delete s.facts.perPeriod;
      // the film is put on the record, as a made-again take would be
      await r.rec.put("social-order", "demo-bakery/o1", { ...order,
        pieces: [{ ...order.pieces[0], files: ["p1.mp4", "p1.png"],
          film: { file: "p1.mp4", frames: 90 } }] });
      for (let day = 0; day < 6; day += 1) {
        r.hours(25);
        await r.tick();
      }
      expect(s.calls.deliver).toBe(1);
      expect((await rows()).map((x: any) => x.status))
        .toEqual(["released"]);
    });
});
