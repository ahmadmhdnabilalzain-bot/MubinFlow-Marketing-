// What this bench cannot do, said plainly. Each of these needs a
// model or a service; none is faked with a filter that only looks
// like it. Until an adapter is connected the answer is a refusal that
// names what would do the work and what the adapter would take.
export type Needs = "speech" | "relight" | "cutout" | "removal"
  | "enlarge" | "newframes";

export type NotConnected = { ok: false; code: "not-connected";
  kind: Needs; refusal: string; whatDoesIt: string;
  adapterTakes: string; adapterReturns: string; today: string };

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
    refusal: "Removing an object from footage is not done: no video "
      + "inpainting model is connected.",
    whatDoesIt: "A video inpainting model that fills the hole "
      + "consistently across frames.",
    adapterTakes: "a clip reference, the object as a mask or a box on "
      + "a frame, and a span",
    adapterReturns: "a clip of the same length with the object gone",
    today: "Reframe or crop it out, or cut to another take." },
  enlarge: {
    refusal: "Films are 1080p or 720p only, so a film is never enlarged "
      + "past 1080p; a plain resize below that only makes it bigger.",
    whatDoesIt: "A video super-resolution model, run as a hosted "
      + "service or a host GPU program.",
    adapterTakes: "a clip reference, a target size, and a span",
    adapterReturns: "a clip at the target size with the same frames "
      + "and sound",
    today: "A clip is conformed to the canvas by scaling; it is not "
      + "made sharper." },
  newframes: {
    refusal: "Adding frames (smooth slow motion from 30 fps footage) "
      + "is not done: FFmpeg's motion interpolation tears on real "
      + "footage and is not offered for client work.",
    whatDoesIt: "A video frame-interpolation model (RIFE class), as a "
      + "service or a host GPU program.",
    adapterTakes: "a clip reference, the target frame rate or speed, "
      + "and a span",
    adapterReturns: "a clip with the extra frames, same look and sound",
    today: "Slow-motion from shot rate footage is held to what the "
      + "frames allow (repeat), best only for a short ramp." },
};

/** The refusal for a thing the bench cannot do. */
export function refuse(kind: Needs): NotConnected {
  return { ok: false, code: "not-connected", kind, ...TABLE[kind] };
}

export const NEEDS = Object.keys(TABLE) as Needs[];
