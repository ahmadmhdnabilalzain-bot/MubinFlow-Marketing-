// The invented Nursery Nook (Dubai baby furniture): its specs, brand,
// look and a work folder. Every service is recorded or local.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { PieceSpec } from "@payroll/marketing-spec-cost";
import { costPiece } from "@payroll/marketing-spec-cost";
import { recordedJudge, recordedPictures, recordedRefs, recordedSound,
  recordedTakes, recordedVoice, soundCosts, takeCost, type Fault,
  type Ocr, type Refs, type Seams, type TakeRequest } from "../src";
import { wordsOf } from "../src/ocr-local";

const beat = (t: number, picture: string, voice = "", text = "") =>
  ({ t, picture, voice, text });

/** A 12 s reel in four beats: English and Arabic text, a voice. */
export const REEL: PieceSpec = {
  id: "nn-reel-1", kind: "reel", durationS: 12, slides: null,
  hook: "Sleep easy tonight", cover: "oak cot in a soft-lit nursery",
  languages: ["en", "ar"], voice: { gender: "female", lang: "en" },
  music: true,
  beats: [
    beat(0, "oak cot reveal, close on the rail", "Sleep easy tonight.",
      "Sleep easy tonight"),
    beat(3, "mother lays baby in the cot", "Made for little ones.",
      "نوم هادئ لطفلك"),
    beat(6, "empty nursery wall background plate"),
    beat(9, "Nursery Nook logo final frame", "Nursery Nook, Dubai.",
      "Nursery Nook Dubai"),
  ],
};

/** Two silent beats and no text: the cheap reel for the stop tests. */
export const SHORT: PieceSpec = {
  id: "nn-reel-2", kind: "reel", durationS: 4, slides: null,
  hook: "New cots", cover: "oak cot", languages: ["en"], voice: null,
  music: true,
  beats: [beat(0, "oak cot reveal, close on the rail"),
    beat(2, "Nursery Nook logo final frame")],
};

export const CAROUSEL: PieceSpec = {
  id: "nn-car-1", kind: "carousel", durationS: null, slides: 3,
  hook: "Three cot checks", cover: "cot with a tick",
  languages: ["en", "ar"], voice: null, music: false,
  beats: [beat(0, "cot", "", "Check the rails"),
    beat(1, "mattress", "", "افحص المرتبة"), beat(2, "label")],
};

export const PICTURE: PieceSpec = {
  id: "nn-pic-1", kind: "picture", durationS: null, slides: null,
  hook: "New in", cover: "changing table", languages: ["en"],
  voice: null, music: false,
  beats: [beat(0, "changing table", "", "New in the shop")],
};

export const STORY: PieceSpec = { ...CAROUSEL, id: "nn-story-1",
  kind: "story", slides: 3, hook: "Cot of the week",
  cover: "oak cot", languages: ["en"] };

export const SET = { hourlyRateAed: 120, rate: 0.9,
  network: "instagram.reel" };

export const sheetOf = (s: PieceSpec, network = "instagram.reel") =>
  costPiece(s, { ...SET, network });

/** The planned faults, one take of a clip each, so the other is kept:
 * a blur, a frozen take, a wrong size and a short one. */
export const FAULTS: Record<string, Fault> = {
  "nn-reel-1-s1:1": "blur", "nn-reel-1-s2:2": "frozen",
  "nn-reel-1-s3:1": "size", "nn-reel-1-s4:2": "short",
};

export function seams(spec: PieceSpec, o: { faults?: Record<string,
  Fault>; actual?: (r: TakeRequest) => number; score?: number } = {}):
Seams & { takes: ReturnType<typeof recordedTakes> } {
  const sheet = sheetOf(spec);
  const sound = soundCosts(spec, sheet);
  const takes = recordedTakes({ cost: takeCost(spec, sheet, SET.rate),
    ...(o.actual ? { actual: o.actual } : {}),
    ...(o.faults ? { faults: o.faults } : {}) });
  return { takes, voice: recordedVoice(sound),
    sound: recordedSound(sound), pictures: recordedPictures(sound),
    judge: recordedJudge(o.score ?? 9), ocr: recordedReader(spec) };
}

/** A recorded reader: every word the spec asks to be drawn or said. */
export function recordedReader(spec: PieceSpec): Ocr {
  const all = [spec.hook, ...spec.beats.flatMap((b) => [b.text, b.voice])];
  return { words: async () => all.flatMap(wordsOf) };
}

/** A warm look as a small .cube table. */
export function writeLook(dir: string): string {
  const n = 9;
  const rows: string[] = [`TITLE "warm"`, `LUT_3D_SIZE ${n}`];
  for (let b = 0; b < n; b++) for (let g = 0; g < n; g++) {
    for (let r = 0; r < n; r++) {
      const c = (v: number, k: number) => Math.min(1, Math.max(0,
        v / (n - 1) * k)).toFixed(6);
      rows.push(`${c(r, 1.08)} ${c(g, 1.0)} ${c(b, 0.9)}`);
    }
  }
  const f = path.join(dir, "warm.cube");
  fs.writeFileSync(f, rows.join("\n") + "\n");
  return f;
}

const font = path.resolve(import.meta.dirname,
  "../../brand-kit/fonts/NotoSansArabic-Bold.ttf");

export const brand = { name: "Nursery Nook",
  colours: { ground: "#101820", ink: "#ffffff", accent: "#f2a900" },
  fonts: { display: "Noto Sans Arabic", body: "Noto Sans Arabic",
    files: [{ family: "Noto Sans Arabic", file: font, weight: 700 }] } };

export function work(name: string): string {
  const d = path.join(os.tmpdir(), "piece-make-proof", name);
  fs.rmSync(d, { recursive: true, force: true });
  fs.mkdirSync(d, { recursive: true });
  return d;
}

export function refs(spec: PieceSpec, dir: string, o: Partial<Refs> = {},
  w = 1080, h = 1920): Refs {
  return { network: "instagram.reel",
    comparison: recordedRefs(spec.kind, w, h), brand, rate: SET.rate,
    route: "ffmpeg", work: dir, look: writeLook(dir), ...o };
}
