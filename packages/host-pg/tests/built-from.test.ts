// A document cites in builtFrom only what is on file for its client and
// its order: neither store files one that names a missing version.
import { describe, expect, it } from "vitest";
import { loadFixture } from "../../contract/tests/marketing-fixture";
import {
  marketingMemoryStore, type MarketingStore,
} from "../../marketing/src/marketing";
import { freshHost } from "./kit";

const C = "demo-bakery";
const WEEKS = ["2026-10-01-31d", "2026-11-01-31d", "2026-12-01-31d"];
const watch = loadFixture("competitor-watch") as
  { envelope: object; body: unknown };
const cited = loadFixture("client-brief") as
  { envelope: object; body: unknown };
type Ref = [string, number];
/** A valid document citing `refs`; `n` tells one from another. */
const doc = (n: number, refs: Ref[] = [], version = 1) => ({ client: C,
  period: WEEKS[n], body: watch.body, envelope: { ...watch.envelope,
    client: C, version, builtFrom: refs.map(([a, v]) =>
      ({ artifact: a, version: v })) } }) as never;

const STORES: [string, () => Promise<MarketingStore>][] = [
  ["memory", async () => marketingMemoryStore()],
  ["postgres", async () => (await freshHost()).host.ports.store],
];
const said = (w: { ok: boolean; message?: string }) =>
  (w.ok ? "kept" : w.message);
const CITED: Ref = ["client-brief", 2];
/** The cited document itself, at `version`. */
const brief = (version: number) => ({ client: C, body: cited.body,
  envelope: { ...cited.envelope, client: C, version, builtFrom: [] } }) as
  never;
const MISSING = new RegExp("builds on client-brief v2, which is not on "
  + "file.*Never leave a source out to get the write through");

describe.each(STORES)("builtFrom in the %s store", (_name, make) => {
  it("is refused when what it cites is not on file", async () => {
    const s = await make();
    expect(said(await s.create(C, "document", doc(0, [CITED]))))
      .toMatch(MISSING);
    let inside = "";
    await s.transaction(C, async (h) => {
      const w = await h.create(C, "document", doc(0, [CITED]));
      inside = said(w) ?? "";
      return w;
    });
    expect(inside).toMatch(MISSING);
  });
  it("is refused for another version of it", async () => {
    const s = await make();
    expect(said(await s.create(C, "document", brief(1)))).toBe("kept");
    expect(said(await s.create(C, "document", doc(1, [CITED]))))
      .toMatch(MISSING);
  });
  it("is kept when it is on file, in this write or before", async () => {
    const s = await make();
    let inside = "";
    await s.transaction(C, async (h) => {
      await h.create(C, "document", brief(2));
      const w = await h.create(C, "document", doc(1, [CITED]));
      inside = said(w) ?? "";
      return w;
    });
    expect(inside).toBe("kept");
  });
  it("is refused when a later write adds a missing one", async () => {
    const s = await make();
    await s.create(C, "document", doc(0));
    const got = await s.list(C, "document");
    if (!got.ok) throw new Error(got.message);
    const { record, version } = got.records[0]!;
    const next = structuredClone(record) as unknown as
      { envelope: { builtFrom: unknown[] } };
    next.envelope.builtFrom = [{ artifact: CITED[0], version: CITED[1] }];
    expect(said(await s.replace(C, "document", next as never, version)))
      .toMatch(MISSING);
  });
});
