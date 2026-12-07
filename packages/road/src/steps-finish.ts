// Step 9b: the finishing tool, where the product's rules lead to it.
// A picture of a released design is exported to its slot's profile by
// the graphic designer (`film_finish`, a queued unit), and the service
// makes the post that waits for the client from the act. A film's
// conform is asked for by the film editor and refused: no tool stores
// the timeline it works from.
import { expect } from "vitest";
import { COMPOSITION } from "../../media-studio/tests/kit";
import { asAgent } from "./figures";
import type { Road } from "./road";
import type { World } from "./world";

async function stored(w: World, client: string, purpose: string,
  ext: string, bytes: Uint8Array) {
  const r = await w.ports.files.put(client, { purpose: purpose as never,
    extension: ext, bytes });
  if (!r.ok) throw new Error(r.message);
  return r.ref;
}
const json = (v: unknown) => new TextEncoder().encode(JSON.stringify(v));

/** WHERE THE ROAD DOES A PART'S WORK. The picture act works from a
 * request sheet (a master still and the composition behind it); no
 * tool of an agent stores one, so the road stores it as the studio
 * would have drawn it. */
async function sheet(w: World, client: string, piece: string) {
  const comp = JSON.parse(COMPOSITION);
  comp.canvas = { ...comp.canvas, width: 1200, height: 1200 };
  comp.safe = { top: 90, bottom: 90, left: 22, right: 22 };
  const composition = await stored(w, client, "request-sheet", "json",
    json({ route: "composition", source: JSON.stringify(comp),
      files: [] }));
  const r: any = await w.ports.media.renderPiece(client, { piece,
    route: "composition", source: composition, mode: "stills",
    times: [0.2] });
  if (!r.ok) throw new Error(r.message);
  const png: any = await w.ports.files.read(client, r.rendered.frames[0]
    .ref);
  const master = await stored(w, client, "media", "png", png.bytes);
  return stored(w, client, "request-sheet", "json", json({ pictures: [{
    master, ratio: "1:1", composition, at: 0.2 }] }));
}

const keysOf = async (r: Road, artifact: string) => {
  const l: any = await r.w.ports.store.list(r.client, "document",
    (d: any) => d.envelope.artifact === artifact);
  return l.records.map((x: any) => x.record.key as string).filter(Boolean)
    .sort() as string[];
};

export async function finishPicture(r: Road) {
  const { w, client } = r;
  const dk = await keysOf(r, "design-deliverable");
  const pk = await keysOf(r, "production-plan");
  const plain = dk.find((k) => !pk.includes(k))!;
  const generated = dk.find((k) => pk.includes(k))!;
  const asDesigner = (piece: string) => asAgent(w, client,
    "graphic-designer", "design-deliverable", r.period, piece);
  // a picture that is not generated has no production plan, and the
  // export needs one signed
  const t1 = await asDesigner(plain);
  const a: any = await t1.call("film_finish", { client, piece: plain,
    act: "export-picture", key: "key-pic-road-1", timeline: await sheet(
      w, client, plain), profiles: ["instagram.feed-image"] });
  expect(a.ok).toBe(false);
  expect(a.message).toContain("no production-plan");
  // a generated picture has one; the scripted plan is a video plan and
  // names no ratio, so the job is refused in the engine's words
  const t2 = await asDesigner(generated);
  const b: any = await t2.call("film_finish", { client, piece: generated,
    act: "export-picture", key: "key-pic-road-2", timeline: await sheet(
      w, client, generated), profiles: ["instagram.feed-image"] });
  expect(b.ok, b.message).toBe(true);
  const done: any = await t2.call("film_finish", { client,
    piece: generated, act: "wait", job: b.output.job });
  expect(done.output.state).toBe("refused");
  expect(String(done.output.why)).toContain("names no ratio");
  r.acct.add("A picture is not finished", "Two designs were exported "
    + "through film_finish. One has no production plan (only a generated "
    + "or video piece gets one) and the export needs one signed: "
    + "refused. The other has a plan, a queued unit ran, and the engine "
    + "refused it: the plan names no ratio.", { plain, generated,
    why: done.output.why },
  "the rules (production-plan is started only for a generated or video "
    + "piece; export-picture needs a signed production plan, so a "
    + "picture that is not generated cannot be exported or made a post) "
    + "and the scripted plan (a video plan, with no ratios); no tool "
    + "stores the request sheet, so the road stored it");
}

export async function filmFinishRefused(r: Road) {
  const { w, client } = r;
  const piece = (await keysOf(r, "rough-cut"))[0]!;
  expect(piece).toBeDefined();
  const t = await asAgent(w, client, "film-editor", "rough-cut", r.period,
    piece);
  const a: any = await t.call("film_finish", { client, piece,
    act: "conform", key: "key-cut-road-1", timeline:
      `${client}/media/no-timeline.json` });
  expect(a.ok).toBe(false);
  expect(a.message).toContain("assets not yet accepted");
  r.acct.add("A film is not finished", "The film editor asked for the "
    + "rough cut to be conformed and was refused: the film is made of "
    + "generated assets the quality reviewer has not accepted.",
  { answer: String(a.message).slice(0, 200) },
  "the generation (media_make needs a provider key, none is stored, so "
    + "no asset is made or accepted) and the finishing tool (conform "
    + "waits for them); no tool stores the timeline it works from, "
    + "either");
}
