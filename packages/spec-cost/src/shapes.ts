// The shared shapes of round 63, copied exactly from the brief.
export type PieceKind = "reel" | "motion" | "carousel" | "picture"
  | "story";

/** One piece of the month, as planned. */
export interface PieceSpec {
  id: string; kind: PieceKind;
  durationS: number | null; slides: number | null;
  hook: string; cover: string;   // cover: what the first frame shows
  languages: ("ar" | "en")[];
  voice: { gender: "female" | "male"; lang: "ar" | "en" } | null;
  music: boolean;
  beats: { t: number; picture: string; voice: string;
    text: string }[];
}
