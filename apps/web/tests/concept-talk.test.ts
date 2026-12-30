// An open talk holds the client's concept roads: list, picture, pick and
// a new set. A talk about another piece holds none of them, and what the
// client picked stays theirs to see.
import { marketingTalkOpen } from "@payroll/engine/marketing";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { conceptImage, conceptsOf, moreConcepts, pickConcept } from
  "../src/server/data/mine-concepts";
import { CLIENT, jobWorld } from "./job-world";
import { payOrder, seedPreviews, shownPrint } from "./concept-seed";

type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
beforeAll(async () => {
  w = await jobWorld();
  await seedPreviews(w.kit, w.job);
  await payOrder(w.kit, w.orderId);
}, 120_000);
afterAll(async () => { await w?.kit.close(); });

const AT = "2026-12-05T09:00:00Z";
const say = { concept: "idea-3", comments: "The light",
  print: shownPrint("idea-3") };

async function talk(id: string, more: object) {
  const t = { ...marketingTalkOpen({ id, client: CLIENT, n: 1,
    channel: "consult", opener: "copywriter", to: "creative-director",
    askerTask: "a1", consultTask: "c1", question: "Which?" }, AT),
  ...more };
  const made = await w.kit.ports.store.create(CLIENT, "consult", t);
  expect(made.ok, JSON.stringify(made)).toBe(true);
}
async function settle(id: string) {
  const s = w.kit.ports.store;
  const g = await s.get(CLIENT, "consult", id);
  if (!g.ok) throw new Error(g.message);
  await s.replace(CLIENT, "consult", { ...g.record, state: "confirmed",
    answer: "Yes.", answeredAt: AT }, g.version);
}
const list = async () => {
  const r = await conceptsOf(w.owner, CLIENT, w.orderId);
  if (!r.ok) throw new Error(r.message);
  return r.value;
};
const picture = (c: string) => conceptImage(w.owner, CLIENT, w.job, c);

describe("concepts while a talk is open", () => {
  it("a talk about another piece of the job holds nothing", async () => {
    await talk("t-other", { jobNumber: w.job,
      ref: { artifact: "seo-audit", version: 1 } });
    expect((await list()).concepts).toHaveLength(5);
    expect(await picture("idea-2")).not.toBeNull();
    await settle("t-other");
  });
  it("shows none, serves none, takes no pick and no new set",
    async () => {
      await talk("t-job", { jobNumber: w.job });
      expect(await list()).toMatchObject({ concepts: [],
        finishing: true, more: "unavailable" });
      expect(await picture("idea-2")).toBeNull();
      expect(await pickConcept(w.owner, CLIENT, w.orderId, say))
        .toMatchObject({ ok: false, code: "finishing" });
      expect(await moreConcepts(w.owner, CLIENT, w.orderId, ""))
        .toMatchObject({ ok: false, code: "finishing" });
      await settle("t-job");
      expect((await list()).concepts).toHaveLength(5);
    });
  it("keeps the picked one in sight, changes wait", async () => {
    expect(await pickConcept(w.owner, CLIENT, w.orderId, say))
      .toMatchObject({ ok: true });
    await talk("t-after", { jobNumber: w.job });
    const v = await list();
    expect(v.concepts.map((c) => c.id)).toEqual(["idea-3"]);
    expect(await picture("idea-3")).not.toBeNull();
    expect(await picture("idea-2")).toBeNull();
  });

  it("shows as picked only the file that was picked", async () => {
    await settle("t-after");
    expect(await picture("idea-3")).not.toBeNull();
    // a newer set puts another picture under the picked concept
    const s = w.kit.ports.store;
    const l: any = await s.list(CLIENT, "document", (d) =>
      d.envelope.artifact === "concept-preview");
    const { record } = l.records[0];
    const rows = record.body["previews"] as { concept: string;
      image?: string }[];
    const other = rows.find((r) => r.concept === "idea-2")!.image;
    const made = await s.create(CLIENT, "document", { ...record,
      envelope: { ...record.envelope,
        version: record.envelope.version + 1 },
      body: { ...record.body, previews: rows.map((r) =>
        r.concept === "idea-3" ? { ...r, image: other } : r) } } as never);
    expect(made.ok, JSON.stringify(made)).toBe(true);
    expect(await picture("idea-3")).toBeNull();
    const v = await list();
    expect(v.checking).toBe(true);
    expect(v.concepts.map((c) => c.id)).not.toContain("idea-3");
  });
});
