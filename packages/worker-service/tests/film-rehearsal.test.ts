// A stored order, from an approved script to an assembled film, with
// every paid door a fake (W-FILM-PARTS); and the same order with one part
// taken away stops and names it.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { fakePorts, SPOKEN } from "../../../tools/lib/genfilm-fakes.mjs";
import { partsDoors, textList }
  from "../../../tools/lib/genfilm-parts-kit.mjs";
import { makeGenFilm } from "../../../tools/lib/social-genfilm.mjs";
import { RECORD } from "../../../tools/lib/social-genfilm-models.mjs";
import { PREPARED }
  from "../../../tools/lib/social-genfilm-prepared.mjs";
import { MIX1, monthRig } from "./social-month-kit";

const FILM = { ...SPOKEN, shots: SPOKEN.shots.map((s: object) => ({ ...s,
  seconds: 4 })) };

/** The order of one month with p9 approved, its film made for real. */
async function order(without?: string) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rehearse-"));
  const modelRecord = path.join(dir, "record.json");
  fs.copyFileSync(RECORD, modelRecord);
  const log: { name: string }[] = [];
  const list = textList(dir);
  if (without && without !== "testTake") delete list[without];
  const d = { ...fakePorts(log), prepared: undefined, modelRecord,
    parts: partsDoors(log, { list, ...(without === "testTake"
      ? { verdict: () => ({ pass: false, judged: "drifts" }) } : {}) }) };
  const r = monthRig({ mix: MIX1, firstDay: "2026-12-28", plan: true });
  r.ports.makeVideo = async (_c, _o, p) => {
    if (p.id !== "p9") return { ...p, files: [`${p.id}.mp4`],
      standIn: false };
    const film = await makeGenFilm({ w: { film: FILM },
      plate: Buffer.from("p"), id: p.id, dir, d, approved: true });
    return { ...p, files: film.error ? [] : [`${p.id}.mp4`], film,
      standIn: false };
  };
  await r.tick();
  r.acts.push({ id: "a1", piece: "p9", kind: "script-approve", at: "" });
  r.hours(1); await r.tick();
  const piece = (await r.state())!.pieces.find((p) => p.id === "p9")!;
  return { r, dir, log, piece };
}

describe("the film rehearsal of a stored order", () => {
  it("goes from the approved script to an assembled film", async () => {
    const { dir, piece } = await order();
    expect(piece.files).toEqual(["p9.mp4"]);
    expect(fs.statSync(path.join(dir, "p9.mp4")).size).toBeGreaterThan(0);
  });

  it.each(PREPARED)("stops and names it without %s", async (part: string) => {
    const { r, dir, piece } = await order(part);
    expect(fs.existsSync(path.join(dir, "p9.mp4"))).toBe(false);
    const q = await r.rec.get<{ reasons: string[] }>("senior-queue",
      "demo-bakery/o1/p9/held");
    expect(piece.files).toEqual([]);
    expect(q!.reasons.join(" ")).toContain(part);
  });
});
