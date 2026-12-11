// The dossier of one watched piece (LEDGER 4fa): everything that was
// measured or read, with a reference, so a made piece can be put next
// to the exact piece it has to beat. A field that could not be filled
// is null (or empty) and has a reason in `unknown`.
import type { PieceDetail } from "@payroll/marketing-viewer-av";
import type { Dimension, PieceKind } from "./types";

/** What a downloader knows beyond `Post` (ig-fetch's PostDetail). */
export interface PostMeta {
  url?: string; coverUrl?: string; pinned?: boolean;
  music?: { title: string; artist: string } | "original audio";
  hashtags?: string[]; locationName?: string;
}

export interface Still { path: string; t: number; label: string }
export interface FileRef { path: string; sha256: string; bytes: number }

export interface Reference {
  handle: string; postId: string; url: string | null;
  date: string; files: FileRef[]; fingerprint: string;
  stills: Still[];
}

export interface Ratio { value: number | null; vsMedian: number | null }

export interface BeatReading {
  bpm: number | null;
  /** Share of cuts within 100 ms of a beat; null with no tempo. */
  cutsOnBeat: number | null;
}

export interface SoundDossier {
  music: { title: string; artist: string; mood: string;
    present: boolean; bpm: number | null; cutsOnBeat: number | null };
  voice: PieceDetail["sound"]["voice"];
  effects: PieceDetail["sound"]["effects"];
  lufs: number | null; truePeakDb: number | null;
}

export interface Score { score: number; reason: string }

export interface DescribeCost {
  seconds: number; ratePerSecond: number; estimate: number;
  /** True when the dossier came from the cache: nothing was spent. */
  cacheHit: boolean;
}

export interface PieceDossier {
  version: 1;
  reference: Reference;
  what: { kind: PieceKind; topic: string | null; offer: string | null;
    callToAction: string | null };
  structure: PieceDetail["shots"];
  effects: PieceDetail["effects"];
  sound: SoundDossier;
  hook: { firstTwoSeconds: string | null; changeBy2s: boolean };
  cover: { source: "cover-image" | "first-frame"; still: string;
    sharpness: number };
  caption: string; hashtags: string[]; locationName: string | null;
  pinned: boolean | null;
  results: { likes: Ratio; comments: Ratio; views: Ratio };
  scores: Record<Dimension, Score>;
  worksWell: string[]; weak: string[]; toBeat: string[];
  cost: DescribeCost;
  /** Field name -> why it could not be filled. */
  unknown: Record<string, string>;
  paths: { json: string; markdown: string };
}
