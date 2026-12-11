import type { PieceDetail } from "@payroll/marketing-viewer-av";

// Shared shapes (LEDGER 4ez; round 63 brief) and the seams of the
// study. Every outside service sits behind one of these interfaces.
export type PieceKind = "reel" | "motion" | "carousel" | "picture";
export type Dimension = "visual" | "transitions" | "voice" | "effects"
  | "animation" | "hook" | "cover";

/** What one post or reel is, measured. */
export interface PieceMeasures {
  kind: PieceKind;
  durationS: number | null;
  width: number; height: number;
  shots: number;
  cutsPerMin: number | null;
  transitionKinds: string[];
  voice: "human" | "synthetic" | "none";
  music: boolean;
  lufs: number | null;
  textOnScreen: boolean;
  arabicText: boolean;
  hookChangeBy2s: boolean;
  sharpness: number;
  motion: number;
  effects: string[];
  judged: Record<Dimension, number>;
}

/** One media file of a post, as the account lists it. */
export interface MediaRef { url: string; type: "image" | "video" }

/** One post, reel or carousel of an account. */
export interface Post {
  id: string;
  kind: "image" | "video" | "carousel";
  takenAt: string; // ISO instant
  caption: string;
  likes: number | null;
  comments: number | null;
  views: number | null; // only where the provider gives it
  media: MediaRef[];
}

export interface PostPage { posts: Post[]; next: string | null }

/** The account's posts, one page at a time. */
export interface PostSource {
  page(handle: string, cursor: string | null): Promise<PostPage>;
}

/** Puts the file behind a media address at `dest` (kept outside git). */
export interface MediaFetcher {
  fetch(url: string, dest: string): Promise<void>;
}

export interface AudioReading {
  voice: "human" | "synthetic" | "none";
  music: boolean;
  /** The sound changes by 2 s (a hit, a voice starting). */
  changeBy2s: boolean;
}
export interface AudioReader { read(file: string): Promise<AudioReading> }

export interface OcrReading {
  text: string;
  /** A line runs off the edge of the frame. */
  cutOff: boolean;
}
export interface OcrReader { read(frame: string): Promise<OcrReading> }

export interface ShotSpan { index: number; startS: number; endS: number }
/** One line of description per shot, in shot order; and, for the
 * dossier, the whole film as typed detail (one paid call). */
export interface Describer {
  describe(file: string, shots: ShotSpan[], frames: string[]):
  Promise<string[]>;
  describeDetail(file: string, ctx: DetailContext): Promise<PieceDetail>;
}
export interface DetailContext { durationS: number; shots: ShotSpan[] }

export interface Seams {
  source: PostSource; fetcher: MediaFetcher; audio: AudioReader;
  ocr: OcrReader; describer: Describer;
}
