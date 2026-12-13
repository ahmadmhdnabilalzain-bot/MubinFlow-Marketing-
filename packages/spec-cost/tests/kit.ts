import type { PieceSpec } from "../src/shapes";

const beat = (t: number, picture: string, voice = "") =>
  ({ t, picture, voice, text: "" });

/** Nursery Nook, an invented Dubai shop: a 30 s reel in six beats. */
export const REEL: PieceSpec = {
  id: "nn-reel-1", kind: "reel", durationS: 30, slides: null,
  hook: "Sleep easy tonight", cover: "oak cot in a soft-lit nursery",
  languages: ["en"], voice: { gender: "female", lang: "en" },
  music: true,
  beats: [
    beat(0, "oak cot reveal, close on the rail", "Sleep easy tonight."),
    beat(5, "mother lays baby in the cot", "Made for little ones."),
    beat(10, "empty nursery wall background plate"),
    beat(15, "changing table on white", "Safe, sturdy, ready."),
    beat(20, "toddler reaches the cot rail"),
    beat(25, "Nursery Nook logo final frame", "Nursery Nook, Dubai."),
  ],
};

export const CAROUSEL: PieceSpec = {
  id: "nn-car-1", kind: "carousel", durationS: null, slides: 6,
  hook: "Five cot checks", cover: "cot with a tick",
  languages: ["en", "ar"], voice: null, music: false,
  beats: [beat(0, "cot"), beat(1, "rail"), beat(2, "mattress")],
};

export const PICTURE: PieceSpec = {
  id: "nn-pic-1", kind: "picture", durationS: null, slides: null,
  hook: "New in", cover: "changing table", languages: ["en"],
  voice: null, music: false, beats: [beat(0, "changing table")],
};

export const SET = { hourlyRateAed: 120, rate: 0.9,
  network: "instagram.reel" };
