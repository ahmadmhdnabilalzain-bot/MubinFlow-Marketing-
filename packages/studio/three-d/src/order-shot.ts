// The 3D shot a client order asks for, as data: one subject (a model
// made in code, or a line of extruded type), one camera flight and one
// light, filmed on a transparent ground so the order can lay it over
// the piece's picture. The order's layer maker supplies the files the
// shot names (`assets`) and renders it; nothing here reads a file.
import type { ShotInput } from "./schema";

export const ORDER_SUBJECTS = ["bottle", "sculpture", "block", "text",
  "file"];
export const ORDER_FLIGHTS = ["orbit", "push", "spline", "still"];
export const MODEL_FILES: Record<string, string> = {
  bottle: "product-bottle.glb", sculpture: "abstract-sculpture.glb",
  block: "architectural-block.glb" };
export const FONT_FILES = { en: "noto-sans-bold.ttf",
  ar: "noto-naskh-arabic-bold.ttf" } as const;
/** Longest line of type a shot extrudes. */
export const MAX_ORDER_TEXT = 24;

export interface OrderShotAsk {
  subject: string;
  text?: string | undefined;
  /** For subject file: the client's model, as kept in the asset folder. */
  file?: string | undefined;
  lang?: "en" | "ar" | undefined;
  flight: string;
  light: string;
  width: number;
  height: number;
  fps: number;
  seconds: number;
}
export interface OrderShot {
  shot: ShotInput;
  /** Files the shot names, looked up in the asset folder. */
  assets: { glb?: string; font?: string };
}

/** The reasons, in words, an ask cannot be shot; [] when it can. */
export function orderShotRefusal(a: Pick<OrderShotAsk,
  "subject" | "text" | "file" | "flight" | "light">): string[] {
  const out: string[] = [];
  if (!ORDER_SUBJECTS.includes(a.subject)) {
    out.push(`subject "${a.subject}" is not one of ${ORDER_SUBJECTS
      .join(", ")}`);
  }
  if (!ORDER_FLIGHTS.includes(a.flight)) {
    out.push(`flight "${a.flight}" is not one of ${ORDER_FLIGHTS
      .join(", ")}`);
  }
  if (a.subject === "file") {
    if (!a.file) out.push("subject file needs the client's model file");
  } else if (a.file) out.push("only subject file takes a file");
  if (a.subject === "text") {
    const t = (a.text ?? "").trim();
    if (!t) out.push("subject text needs the line to extrude");
    else if (t.length > MAX_ORDER_TEXT || t.includes("\n")) {
      out.push(`the line is one line of at most ${MAX_ORDER_TEXT} letters`);
    }
  } else if (a.text) out.push("only subject text takes text");
  return out;
}

const V = (x: number, y: number, z: number): [number, number, number] =>
  [x, y, z];
const FOV = 36;
const TAN = Math.tan((FOV / 2) * Math.PI / 180);

/** Size of the subject in cm: width, height (what the camera frames). */
function extent(a: OrderShotAsk): [number, number, number] {
  if (a.subject !== "text") return [18, 18, 9];
  const n = [...(a.text ?? "")].length;
  const em = Math.min(10, Math.max(4, 70 / Math.max(1, n * 0.62)));
  return [n * em * 0.62, em * 1.2, em];
}

function model(a: OrderShotAsk, em: number): object {
  if (a.subject === "text") {
    return { kind: "text", text: (a.text ?? "").trim(),
      font: FONT_FILES[a.lang ?? "en"], licence: "OFL-1.1",
      source: "Noto fonts project", size: em, depth: em * 0.35,
      bevel: em * 0.02, direction: a.lang === "ar" ? "rtl" : "auto" };
  }
  if (a.subject === "file") {
    return { kind: "glb", file: a.file, size: 18,
      licence: "client-supplied", source: "the client's own file" };
  }
  return { kind: "glb", file: MODEL_FILES[a.subject], size: 18,
    licence: "MIT", source: "made in code by the asset pipeline" };
}

/** Distance at which the subject fills about 0.72 of a portrait frame. */
function distance(w: number, h: number, aspect: number): number {
  const byH = h / (2 * TAN * 0.72);
  const byW = w / (2 * TAN * aspect * 0.72);
  return Math.max(byH, byW, 30);
}

function camera(a: OrderShotAsk, mid: number, d: number): object {
  const look = V(0, mid, 0);
  const base = { position: V(0, mid + d * 0.12, d), lookAt: look,
    fov: FOV };
  const t = a.seconds;
  if (a.flight === "orbit") {
    return { ...base, orbit: { degrees: 70, easing: "ease" } };
  }
  if (a.flight === "push") {
    return { ...base, push: { toPosition: V(0, mid + d * 0.06, d * 0.72),
      easing: "ease" } };
  }
  if (a.flight === "spline") {
    return { ...base, path: { keys: [
      { at: 0, position: V(-d * 0.6, mid + d * 0.18, d * 0.95),
        lookAt: look },
      { at: t / 2, position: V(d * 0.1, mid + d * 0.3, d * 0.78),
        lookAt: look },
      { at: t, position: V(d * 0.6, mid + d * 0.1, d * 0.95),
        lookAt: look }] } };
  }
  return base;
}

/** The shot for one ask; refused in words by `orderShotRefusal` first. */
export function orderShot(a: OrderShotAsk): OrderShot {
  const [w, h, em] = extent(a);
  const mid = a.subject === "text" ? 0 : 9;
  const d = distance(w, h, a.width / a.height);
  const at = a.subject === "text" ? V(0, 0, 0) : V(0, 0, 0);
  const shot: ShotInput = { version: 1, name: `order-${a.subject}`,
    seed: 7, canvas: { width: a.width, height: a.height, fps: a.fps,
      seconds: a.seconds },
    objects: [{ id: "subject", model: model(a, em) as never,
      position: at, material: { baseColor: "#ffffff", roughness: 0.35,
        metallic: 0.2 }, physics: { mode: "none" } }],
    lights: [{ kind: "area", position: V(-d * 0.6, mid + d * 0.5, d * 0.7),
      target: V(0, mid, 0), intensity: 4, size: d * 0.35,
      ...(a.light === "sweep" ? { sweep: { to: V(d * 0.6, mid + d * 0.5,
        d * 0.7), from: 0, easing: "ease" } } : {}) }],
    environment: { kind: "studio", color: "#101216", intensity: 0.6 },
    camera: camera(a, mid, d) as never,
    render: { samples: 24, denoise: false, shutter: 0,
      motionBlurSamples: 1, transparent: true, exposure: 0 } };
  return { shot, assets: a.subject === "text"
    ? { font: FONT_FILES[a.lang ?? "en"] }
    : { glb: (a.subject === "file" ? a.file : MODEL_FILES[a.subject]) as
      string } };
}
