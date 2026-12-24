// What this bench cannot do, said plainly. None is faked with a filter
// that only looks like it. For a need a tool of ours can do, the
// refusal names what would do the work and what the adapter would
// take. Upscaling, in-between frames and in-painting are not offered:
// we use no such service.
export type Needs = "speech" | "relight" | "cutout" | "removal"
  | "enlarge" | "newframes";

export type NotConnected = { ok: false; code: "not-connected";
  kind: Needs; refusal: string; whatDoesIt: string;
  adapterTakes: string; adapterReturns: string; today: string };

const NONE = { whatDoesIt: "Nothing: we use no service for this.",
  adapterTakes: "nothing", adapterReturns: "nothing" };

/** Needs no host tool may be named for. */
export const NEVER: readonly Needs[] = ["removal", "enlarge",
  "newframes"];

const TABLE: Record<Needs, Omit<NotConnected, "ok" | "code" | "kind">> = {
  speech: {
    refusal: "Speech as timed words is not made here: no speech "
      + "recogniser is installed or connected.",
    whatDoesIt: "A speech-to-text model with word timestamps: Whisper "
      + "(code and weights MIT-licensed) run as a host program such as "
      + "whisper.cpp or faster-whisper, or a hosted speech service.",
    adapterTakes: "a file reference, a language (English or Arabic), "
      + "and a time span",
    adapterReturns: "words with start and end seconds and a confidence "
      + "each, and the language found",
    today: "Cut speech by ear: loudness and silence are measured; the "
      + "words are not. Weights are 75 MB to 3 GB, so it is a host "
      + "install, not part of this package." },
  relight: {
    refusal: "Relighting a shot (moving or adding a light) is not "
      + "done: a grade changes the whole picture, not where light falls.",
    whatDoesIt: "A video relighting model that estimates normals and "
      + "albedo per frame, or a re-render from a 3D scene.",
    adapterTakes: "a clip reference, a light direction, colour and "
      + "strength, and a span",
    adapterReturns: "a new clip of the same length and size, and the "
      + "model's version",
    today: "Use primary correction and a masked local correction for "
      + "what a filter can honestly do (lift, balance, a vignette)." },
  cutout: {
    refusal: "Cutting a subject out of footage is not done: no "
      + "segmentation model is connected, and a colour key would "
      + "fail on real backgrounds.",
    whatDoesIt: "A video matting or segmentation model (a SAM-class "
      + "tracker with a matting pass), or a green-screen key on footage "
      + "shot for it.",
    adapterTakes: "a clip reference, a point or a box on one frame "
      + "to say which subject, and a span",
    adapterReturns: "an alpha matte sequence or a clip with alpha, "
      + "frame for frame",
    today: "Film the subject on a plain background, or use a shape "
      + "mask (ellipse or rectangle) for a soft local correction." },
  removal: {
    refusal: "Removing an object from footage is not done.",
    ...NONE,
    today: "Reframe or crop it out, or cut to another take." },
  enlarge: {
    refusal: "Films are 1080p or 720p only, so a film is never enlarged "
      + "past 1080p; a plain resize below that only makes it bigger.",
    ...NONE,
    today: "A clip is conformed to the canvas by scaling; it is not "
      + "made sharper." },
  newframes: {
    refusal: "Adding frames (smooth slow motion from 30 fps footage) "
      + "is not done: no frame is made up, repeated or blended.",
    ...NONE,
    today: "Slow motion needs footage shot or generated at the higher "
      + "rate the slow-down asks for." },
};

/** The refusal for a thing the bench cannot do. */
export function refuse(kind: Needs): NotConnected {
  return { ok: false, code: "not-connected", kind, ...TABLE[kind] };
}

export const NEEDS = Object.keys(TABLE) as Needs[];
