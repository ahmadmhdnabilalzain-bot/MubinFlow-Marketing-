// Stand-in specs for the prompt tests: a made-up bakery, no client.
import type {
  FilmSpec, PictureSpec, Shot,
} from "../src/prompt-types";

export const shot = (o: Partial<Shot> = {}): Shot => ({
  size: "medium", move: "push in", speed: "slowly",
  subject: "a baker in a white apron",
  action: "lifts a loaf from the oven tray and sets it on the rack",
  place: "a small tiled bakery kitchen", light: "window light", ...o,
});

export const film = (o: Partial<FilmSpec> = {}): FilmSpec => ({
  version: 1, family: "seedance", mode: "text", aspect: "9:16", seconds: 5,
  shots: [shot()], ending: "resolve",
  sound: { mode: "set", ambience: ["oven fan hum"] }, ...o,
});

export const pic = (o: Partial<PictureSpec> = {}): PictureSpec => ({
  family: "gpt-image", kind: "product", aspect: "9:16",
  use: "a product photograph for a vertical advertisement",
  scene: "a pale stone counter, morning window light from the left",
  subject: "the tin in @Image 1, centred in the lower half",
  light: "soft shadow to the right",
  refs: [{ tag: "@Image 1", kind: "image", role: "appearance",
    use: "the tin's shape, lid and label" }],
  keep: ["the tin's shape, lid and label"],
  clean: { where: "The top third", colour: "warm cream" }, ...o,
});

export const codes = (r: { ok: boolean; refusals?: { code: string }[];
  warnings?: { code: string }[] }, k: "refusals" | "warnings") =>
  (r[k] ?? []).map((x) => x.code);
