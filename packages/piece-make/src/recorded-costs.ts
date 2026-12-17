// The recorded makers charge what the cost sheet allows for each call,
// rounded down, so a clean run spends a little under the sheet.
import { coverShot, planShots, type PieceCost, type PieceSpec }
  from "@payroll/marketing-spec-cost";
import type { RecordedSound } from "./recorded-sound";
import type { Micros, TakeRequest } from "./types";

const line = (s: PieceCost, key: string) =>
  s.lines.find((l) => l.key === key)?.aedMicros ?? 0;

export function takeCost(spec: PieceSpec, sheet: PieceCost, rate: number,
  shortSide = 1080): (r: TakeRequest) => Micros {
  const per = new Map(planShots(spec, shortSide).map((s) => [s.id,
    Math.floor(line(sheet, `video:${s.id}`)
      / coverShot(s, rate).attempts)]));
  return (r) => per.get(r.shot.id) ?? 0;
}

export function soundCosts(spec: PieceSpec, sheet: PieceCost):
RecordedSound {
  const chars = spec.beats.reduce((n, b) => n + b.voice.length, 0);
  const cuts = Math.max(1, spec.beats.length - 1);
  const pics = Math.max(1, spec.slides ?? spec.beats.length);
  return { voicePerChar: chars ? line(sheet, "voice") / chars : 0,
    musicCost: line(sheet, "music"),
    effectCost: Math.floor(line(sheet, "sfx") / cuts),
    pictureCost: Math.floor(line(sheet, "pictures")
      / (spec.kind === "carousel" || spec.kind === "story" ? pics : 1)) };
}
