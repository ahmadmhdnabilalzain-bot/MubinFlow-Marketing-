// The picture and the film of the road, made on the studio through
// the host's media port (nothing is bought), as the render tool would
// ask for them: a source stored under the client, then a render.
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { exportPicture } from "@payroll/marketing-finish";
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
  // the headline arrives as one line: between two words one frame barely
  // changes, and some encoders make the rate check read it as repeated
  const c = JSON.parse(COMPOSITION);
  c.tracks[1].clips[0].props.build = "line";
  const ref = await source(w, client, "composition", JSON.stringify(c));
  const r = await w.ports.media.renderPiece(client, { piece,
    route: "composition", source: ref, mode: "final" });
  if (!r.ok) return r;
  return { ok: true as const, file: r.rendered.file!,
    rendered: r.rendered };
}

/** The studio's still (a PNG) made the picture of the platform: the
 * finishing package's picture export, through Instagram's feed profile
 * (the plan designed 4:5, the shape the still was made at). */
export async function toJpeg(w: World, client: string, ref: string) {
  const got = await w.ports.files.read(client, ref);
  if (!got.ok) throw new Error(got.message);
  const dir = mkdtempSync(path.join(tmpdir(), "road-jpeg-"));
  writeFileSync(path.join(dir, "in.png"), got.bytes);
  const r = await exportPicture({ designedRatios: ["4:5"],
    pictures: [{ master: { file: path.join(dir, "in.png"),
      ratio: "4:5" } }], profiles: ["instagram.feed-image"],
    brandColours: [], out: path.join(dir, "out") });
  if (!r.ok) throw new Error(r.refusals.map((x) => x.why).join("; "));
  const put = await w.ports.files.put(client, { purpose: "media",
    extension: "jpg", bytes: new Uint8Array(
      readFileSync(r.files[0]!.file)) });
  if (!put.ok) throw new Error(put.message);
  return put.ref;
}
