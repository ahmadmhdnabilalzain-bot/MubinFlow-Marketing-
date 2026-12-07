// The picture and the film of the road, made on the studio through
// the host's media port (nothing is bought), as the render tool would
// ask for them: a source stored under the client, then a render.
import { execFile } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { COMPOSITION } from "../../media-studio/tests/kit";
import type { World } from "./world";

async function source(w: World, client: string, route: string,
  text: string) {
  const r = await w.ports.files.put(client, { purpose: "request-sheet",
    extension: "json", bytes: new TextEncoder().encode(JSON.stringify(
      { route, source: text, files: [] })) });
  if (!r.ok) throw new Error(r.message);
  return r.ref;
}

/** A still of a composition: the picture of a post. */
export async function makePicture(w: World, client: string, piece: string) {
  // a feed picture is 4:5 (the profile takes 4:5 to 1.91:1)
  const c = JSON.parse(COMPOSITION);
  c.canvas = { ...c.canvas, width: 1080, height: 1350 };
  c.safe = { top: 90, bottom: 224, left: 22, right: 22 };
  const ref = await source(w, client, "composition", JSON.stringify(c));
  const r = await w.ports.media.renderPiece(client, { piece,
    route: "composition", source: ref, mode: "stills", times: [0.4] });
  if (!r.ok) return r;
  return { ok: true as const, frame: r.rendered.frames[0]!.ref,
    rendered: r.rendered };
}

/** The final render of a composition: the film of a post. */
export async function makeFilm(w: World, client: string, piece: string) {
  const ref = await source(w, client, "composition", COMPOSITION);
  const r = await w.ports.media.renderPiece(client, { piece,
    route: "composition", source: ref, mode: "final" });
  if (!r.ok) return r;
  return { ok: true as const, file: r.rendered.file!,
    rendered: r.rendered };
}

/** WHERE THE ROAD DOES A PART'S WORK (gap 14). The studio's still is a
 * PNG; Instagram takes JPEG only, and nothing in the product turns a
 * still into the platform's picture. FFmpeg does it here, and the
 * JPEG is stored as the studio would have stored it. */
export async function toJpeg(w: World, client: string, ref: string) {
  const got = await w.ports.files.read(client, ref);
  if (!got.ok) throw new Error(got.message);
  const dir = mkdtempSync(path.join(tmpdir(), "road-jpeg-"));
  writeFileSync(path.join(dir, "in.png"), got.bytes);
  await promisify(execFile)("ffmpeg", ["-v", "error", "-y", "-i",
    path.join(dir, "in.png"), "-q:v", "2", path.join(dir, "out.jpg")]);
  const put = await w.ports.files.put(client, { purpose: "media",
    extension: "jpg", bytes: new Uint8Array(readFileSync(
      path.join(dir, "out.jpg"))) });
  if (!put.ok) throw new Error(put.message);
  return put.ref;
}
