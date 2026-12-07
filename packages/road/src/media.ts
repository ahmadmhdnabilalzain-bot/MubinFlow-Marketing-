// The picture and the film of the road, made on the studio through
// the host's media port (nothing is bought), as the render tool would
// ask for them: a source stored under the client, then a render.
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
  const ref = await source(w, client, "composition", COMPOSITION);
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
