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
async function sheet(w: World, client: string, piece: string,
  count: number) {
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
  const one = { master, ratio: "1:1", composition, at: 0.2 };
  // a carousel is two pictures or more
  return stored(w, client, "request-sheet", "json",
    json({ pictures: Array.from({ length: count }, () => one) }));
}

const keysOf = async (r: Road, artifact: string) => {
  const l: any = await r.w.ports.store.list(r.client, "document",
    (d: any) => d.envelope.artifact === artifact);
  return l.records.map((x: any) => x.record.key as string).filter(Boolean)
    .sort() as string[];
};

export async function finishPicture(r: Road) {
  const { w, client } = r;
  const pk = await keysOf(r, "production-plan");
  // a studio still and a generated one: each has its own signed plan
  const studio = "rim-202612-001", generated = "rim-202612-005";
  expect(pk).toEqual(expect.arrayContaining([studio, generated]));
  const finish = async (piece: string, key: string, profile: string,
    count: number) => {
    const t = await asAgent(w, client, "graphic-designer",
      "design-deliverable", r.period, piece);
    const b: any = await t.call("film_finish", { client, piece,
      act: "export-picture", key,
      timeline: await sheet(w, client, piece, count),
      profiles: [profile] });
    expect(b.ok, b.message).toBe(true);
    const done: any = await t.call("film_finish", { client, piece,
      act: "wait", job: b.output.job });
    expect(done.output.state, done.output.why).toBe("done");
    expect(done.output.deliverable).toBe(true);
    expect(done.output.pictures).toHaveLength(count);
  };
  await finish(studio, "key-pic-road-1", "instagram.carousel-item", 2);
  await finish(generated, "key-pic-road-2", "instagram.feed-image", 1);
  r.acct.add("Pictures finished", "Two designs were exported through "
    + "film_finish, a studio still and a generated one, each under its "
    + "own signed picture plan. A studio still's plan buys nothing.",
  { studio, generated },
  "no tool stores the request sheet, so the road stored it");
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
