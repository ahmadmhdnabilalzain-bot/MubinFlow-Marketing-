// `media_make`, act film: a film of the film flow is filed against a
// film asset of a signed plan only with the flow's own journal record
// of those very bytes, and then judged like any attempt.
import { createHash } from "node:crypto";
import { beforeEach, describe, expect, it } from "vitest";
import {
  ask, backing, judge, make, maker, mkRig, reviewer,
} from "./mk-kit";

const BYTES = new TextEncoder().encode("a made film");
const hash = (b: Uint8Array) => createHash("sha256").update(b)
  .digest("hex");
const record = (piece: string) => ({ record: "made-content", made: true,
  component: "generated-film", piece, provider: "fal",
  model: "happy_wan", requestSheetHash: "a".repeat(64),
  resultHash: hash(BYTES), cost: 600_000 });
type Flow = Record<string, { bytes: Uint8Array; record: unknown }>;
const rig = (flow: Flow) => mkRig({ film: async (_c, _p, asset) =>
  flow[asset] ?? null });
const filing = (asset: string, key = `key-${asset}`) =>
  ({ ...make(asset, key), act: "film" });
const said = (a: unknown) => ask(a).message;

describe.each([false, true])("with the store %s", (store) => {
  beforeEach(() => { backing.store = store; });

  it("files a journalled film, and the reviewer accepts it", async () => {
    const r = await rig({ "shot-two": { bytes: BYTES,
      record: record("shot-two") } });
    const gen = await maker(r);
    // a film starts from its accepted still, never from words alone
    await gen.call("media_make", make("still-one", "key-still-1"));
    await (await reviewer(r)).call("media_make",
      judge("still-one", 1, "accept"));
    const filed = ask(await gen.call("media_make", filing("shot-two")));
    expect(filed.output).toMatchObject({ state: "made", cost: 600_000,
      usable: true });
    const done = ask(await (await reviewer(r)).call("media_make",
      judge("shot-two", 1, "accept")));
    expect(done.output.state).toBe("accepted");
    // the still is the one paid ask; filing a film asks for nothing
    expect(r.media.log).toHaveLength(1);
    expect(ask(await gen.call("media_make", filing("shot-two")))
      .output.replayed).toBe(true);
    expect(said(await gen.call("media_make",
      filing("shot-two", "key-again")))).toMatch(/filed already/);
  });

  it("refuses a film with no journal, or other bytes", async () => {
    const other = new TextEncoder().encode("another film");
    const r = await rig({
      "shot-two": { bytes: other, record: record("shot-two") },
      "shot-one": { bytes: BYTES, record: record("shot-two") } });
    const gen = await maker(r);
    expect(said(await gen.call("media_make", filing("shot-two"))))
      .toMatch(/other-file/);
    expect(said(await gen.call("media_make", filing("shot-one"))))
      .toMatch(/no-journal/);
    expect(await r.attempts.list(r.client, "k1")).toHaveLength(0);
  });

  it("files nothing but a film, and only with a journal port", async () => {
    const r = await mkRig();
    const gen = await maker(r);
    expect(said(await gen.call("media_make", filing("still-one"))))
      .toMatch(/no such film/);
    expect(said(await gen.call("media_make", filing("shot-two"))))
      .toMatch(/journal is not connected/);
    expect((ask(await (await reviewer(r)).call("media_make",
      filing("shot-two")))).ok).toBe(false);
  });
});
