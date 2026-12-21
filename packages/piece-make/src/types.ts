// The shapes of piece-make: the seams (every outside service sits
// behind one), the references a piece is gated against, and the result.
import type { Comparison, Dimension, GateResult, Judge, PieceMeasures }
  from "@payroll/marketing-beat-gate";
import type { CaptionWord } from "@payroll/marketing-delivery-profiles";
import type { BrandInput } from "@payroll/marketing-motion-html";
import type { MarketingSector, MarketingSlideCopy, MarketingSocialBrand }
  from "@payroll/marketing-social-templates";
import type { ShotLine } from "@payroll/marketing-spec-cost";

/** AED micros, as the cost sheet counts them. */
export type Micros = number;

export interface TakeRequest {
  shot: ShotLine; clip: number; take: number;
  width: number; height: number; seconds: number; fps: number;
  /** What the beat gate asked to change in the make before this one
   * (LEDGER 4oi); empty on the first make. */
  fixes?: readonly string[];
}
export interface Made { file: string; costAedMicros: Micros }

/** Film takes through the media-gen route. */
export interface TakeMaker {
  estimate(r: TakeRequest): Promise<Micros>;
  generate(r: TakeRequest, dir: string): Promise<Made>;
}

export interface SpokenLine extends Made {
  seconds: number;
  /** Times from the start of the line. */
  words: CaptionWord[];
}
export interface VoiceMaker {
  speak(line: { beat: number; text: string; lang: "ar" | "en";
    gender: "female" | "male" }, dir: string): Promise<SpokenLine>;
}
export interface SoundMaker {
  music(seconds: number, dir: string): Promise<Made>;
  effect(name: string, seconds: number, dir: string): Promise<Made>;
}
export interface PictureMaker {
  picture(r: { prompt: string; index: number; width: number;
    height: number; fixes?: readonly string[] }, dir: string):
    Promise<Made>;
}
/** Reads the words in a picture; the live form is the local Tesseract. */
export interface Ocr {
  words(png: string, lang: "ar" | "en"): Promise<string[]>;
}
/** The blind judge of the beat gate, and the scores of our piece. */
export interface GateJudge extends Judge {
  score(m: PieceMeasures, file: string): Record<Dimension, number>;
}

export interface Seams {
  takes: TakeMaker; voice: VoiceMaker; sound: SoundMaker;
  pictures: PictureMaker; judge: GateJudge;
  /** Reads text back from a frame; without it the check is skipped. */
  ocr?: Ocr;
}

/** Code-made social templates (LEDGER 4nt): when set, a picture,
 * carousel or story is laid by a template family, not a text band. */
export interface SocialRef {
  sector: MarketingSector;
  /** Stable key of the client: the same client keeps the same look. */
  clientKey: string;
  brand: MarketingSocialBrand;
  /** A family id; without one the client's pick for the sector. */
  family?: string;
  /** A studio proof of a held family (never set for a client). */
  proof?: boolean;
  /** Business the pictures were made for; a picture whose tag names
   * another business is refused (LEDGER 4og). */
  business?: string;
  /** Families other clients of the sector already have. */
  taken?: string[];
  /** Kicker, body, call to action and figure of each slide, by index;
   * the headline of a slide is its beat's text. */
  slides?: Partial<MarketingSlideCopy>[];
}

/** What a piece is made from, besides the spec and the sheet. */
export interface Refs {
  /** Delivery profile id, e.g. `instagram.reel`. */
  network: string;
  /** The reference dossiers: the client's pieces and the rivals'. */
  comparison: Comparison;
  brand: BrandInput;
  /** The first-pass rate the cost sheet was made at. */
  rate: number;
  route: "ffmpeg" | "blender";
  /** A .cube look for the colour finish. */
  look?: string;
  work: string;
  /** Blender's Python, when not at the usual place. */
  blenderPython?: string;
  social?: SocialRef;
  /** Most makes of one piece: the first, then one more for each time
   * the beat gate refuses and gives fixes (LEDGER 4oi). Default
   * PIECE_MAKES_MAX. */
  makes?: number;
  /** Most vendor calls of one piece in flight at once (takes of a
   * clip, shots, slides); 1 is one after another. Default
   * PIECE_PARALLEL. */
  parallel?: number;
}

export interface LogEntry { at: string; step: string; note: string }

export interface Spend {
  aedMicros: Micros; sheetAedMicros: Micros;
  byLine: Record<string, { spent: Micros; cap: Micros }>;
}

export type Stage = "plan" | "takes" | "sound" | "text" | "render"
  | "export" | "spend" | "gate";

export interface PieceMade {
  ok: true; id: string; kind: string;
  file: string; files: string[]; sha256: string[];
  width: number; height: number; route: string;
  gate: GateResult; spend: Spend; log: LogEntry[];
  measures: PieceMeasures; renderMs: number;
}
export interface PieceStopped {
  ok: false; id: string; stage: Stage; reason: string;
  /** What to change; set when the gate refused delivery. */
  fixes: string[]; gate: GateResult | null;
  /** The file the gate refused: made, but not delivered. */
  file: string | null;
  spend: Spend; log: LogEntry[];
}
export type PieceResult = PieceMade | PieceStopped;
