/// <reference path="../../../asset-pipe/src/draco3dgltf.d.ts" />
// A client's own 3D model, checked before it can become a scene. Only
// a .glb or .gltf is taken. The file is read, tidied with the asset
// pipeline and measured against the same size and triangle budgets as
// our own models. A file that fails is refused in plain words and
// nothing is kept. The model belongs to the client who uploaded it:
// the record names that client and no licence of ours covers it.
import {
  checkBudget, makeIO, measure, optimise, BUDGETS,
} from "../../../asset-pipe/src/index";
import type { Measure } from "../../../asset-pipe/src/index";

/** Most bytes read from an upload at all, before any parsing: 200 MB
 * (4wj), sent in pieces to storage, never as one form held whole. */
export const MAX_UPLOAD_BYTES = 200 * 1024 * 1024;
/** Most bytes of a model sent as one multipart form, which a server
 * must hold whole to read; a larger one is sent in pieces. */
export const MAX_FORM_BYTES = 25 * 1024 * 1024;
/** Most triangles a file may hold as sent; the tidied file then has to
 * fit the scene budget. */
export const MAX_SENT_TRIANGLES = 600_000;

export interface ModelUpload {
  name: string;
  bytes: Uint8Array;
  /** The client who owns the file. */
  client: string;
  job: string;
}

export interface OwnRecord {
  own: true;
  client: string;
  job: string;
  fileName: string;
  /** No licence of ours covers it: it is the client's. */
  licence: "client-owned";
}

export interface ModelScene {
  block: "turntable";
  /** Filled in by the route that keeps the file. */
  glbUrl: string;
  maxBytes: number;
  phoneMaxBytes: number;
}

export type ModelResult =
  | { ok: true; glb: Uint8Array; measure: Measure; phoneFits: boolean;
    steps: string[]; record: OwnRecord; scene: ModelScene }
  | { ok: false; why: string };

const no = (why: string): ModelResult => ({ ok: false, why });
const MB = (n: number) => `${(n / 1024 / 1024).toFixed(1)} MB`;

/** "glb", "gltf", or "" for any other name. */
export function modelKind(name: string): "glb" | "gltf" | "" {
  const parts = name.toLowerCase().split(".");
  const ext = parts.length > 1 ? parts[parts.length - 1] : "";
  return ext === "glb" || ext === "gltf" ? ext : "";
}

const looksLikeGlb = (b: Uint8Array) =>
  b.length >= 12 && b[0] === 0x67 && b[1] === 0x6c && b[2] === 0x54
  && b[3] === 0x46;
const looksLikeGltf = (b: Uint8Array) => {
  const head = new TextDecoder().decode(b.subarray(0, 64)).trimStart();
  return head.startsWith("{");
};

async function read(kind: "glb" | "gltf", bytes: Uint8Array) {
  const io = await makeIO();
  if (kind === "glb") return io.readBinary(bytes);
  const json = JSON.parse(new TextDecoder().decode(bytes));
  return io.readJSON({ json, resources: {} });
}

export async function checkModel(u: ModelUpload): Promise<ModelResult> {
  const kind = modelKind(u.name);
  if (!kind) {
    return no("Only a .glb or .gltf model can be used. Export your model "
      + "as glb and send it again.");
  }
  if (u.bytes.length === 0) return no("The file is empty.");
  if (u.bytes.length > MAX_UPLOAD_BYTES) {
    return no(`The file is ${MB(u.bytes.length)}; the most we take is `
      + `${MB(MAX_UPLOAD_BYTES)}. Reduce its textures or its detail.`);
  }
  const shaped = kind === "glb" ? looksLikeGlb(u.bytes)
    : looksLikeGltf(u.bytes);
  if (!shaped) {
    return no(`This is not a real .${kind} file. Export it again as `
      + `${kind} and send that.`);
  }
  let doc;
  try { doc = await read(kind, u.bytes); }
  catch {
    return no("We could not open this model. A .gltf must hold its "
      + "pictures inside the file; export a single .glb instead.");
  }
  const sent = measure(doc, u.bytes.length);
  if (sent.triangles === 0) return no("The model holds no shapes to show.");
  if (sent.triangles > MAX_SENT_TRIANGLES) {
    return no(`The model has ${sent.triangles.toLocaleString("en-GB")} `
      + `triangles; the most we take is `
      + `${MAX_SENT_TRIANGLES.toLocaleString("en-GB")}. Simplify the model.`);
  }
  return fit(u, doc, sent);
}

async function fit(u: ModelUpload, doc: Awaited<ReturnType<typeof read>>,
  sent: Measure): Promise<ModelResult> {
  const io = await makeIO();
  const glbIn = await io.writeBinary(doc);
  const tidy = await optimise(glbIn, { tier: "desktop" });
  const m = measure(tidy.doc, tidy.glb.length);
  const bad = checkBudget(m, "desktop").filter((l) => !l.ok);
  if (bad.length > 0) return no(refusal(bad, sent));
  const phoneFits = checkBudget(m, "phone").every((l) => l.ok);
  return { ok: true, glb: tidy.glb, measure: m, phoneFits,
    steps: tidy.steps,
    record: { own: true, client: u.client, job: u.job, fileName: u.name,
      licence: "client-owned" },
    scene: { block: "turntable", glbUrl: "",
      maxBytes: BUDGETS.desktop.fileBytes,
      phoneMaxBytes: BUDGETS.phone.fileBytes } };
}

const LABEL: Record<string, string> = {
  triangles: "triangles", drawCalls: "separate parts",
  textureBytes: "picture memory", fileBytes: "file size",
};

function refusal(bad: ReturnType<typeof checkBudget>, sent: Measure) {
  const parts = bad.map((l) => l.key === "fileBytes"
    || l.key === "textureBytes"
    ? `${LABEL[l.key]} is ${MB(l.used)}, the most is ${MB(l.limit)}`
    : `${LABEL[l.key]}: ${l.used.toLocaleString("en-GB")}, the most is `
      + l.limit.toLocaleString("en-GB"));
  return `Even after tidying, the model is too heavy for a web page (`
    + `${parts.join("; ")}). As sent it had `
    + `${sent.triangles.toLocaleString("en-GB")} triangles. Simplify it, `
    + `or shrink its textures, and send it again.`;
}
