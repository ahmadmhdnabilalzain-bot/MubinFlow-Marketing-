export type PieceKind = "reel" | "motion" | "carousel" | "picture"
  | "story";
/** The kinds a package's count is made of. A story is sold beside it,
 * never inside it (LEDGER 4nm). */
export type FeedKind = Exclude<PieceKind, "story">;
export const KINDS: FeedKind[] = ["reel", "motion", "carousel",
  "picture"];

export type PackageId = "twice-a-week" | "four-a-week" | "daily";

export interface Beat {
  t: number; picture: string; voice: string; text: string;
}

/** One piece of the month, as planned (shared shape, LEDGER 4ez). */
export interface PieceSpec {
  id: string; kind: PieceKind;
  durationS: number | null; slides: number | null;
  hook: string; cover: string;
  languages: ("ar" | "en")[];
  voice: { gender: "female" | "male"; lang: "ar" | "en" } | null;
  music: boolean;
  beats: Beat[];
}

/** What the study found, as a plain object. */
export interface StudyFindings {
  /** 0..1 per kind: how weak the rivals are at it (1 = very weak). */
  rivalWeakness?: Partial<Record<PieceKind, number>>;
  /** Kinds the client's own account never or rarely uses. */
  clientGaps?: PieceKind[];
}

export type Mix = Record<FeedKind, number>;

export interface WriteRequest {
  id: string; kind: PieceKind; durationS: number | null;
  slides: number | null; language: "ar" | "en";
  topic: string;
}
export interface Written {
  hook: string; cover: string; beats: Beat[];
}
/** An agent in production; a recorded one in tests. */
export interface Writer {
  write(req: WriteRequest): Promise<Written>;
}
