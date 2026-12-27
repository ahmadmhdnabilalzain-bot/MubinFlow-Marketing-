import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { conceptsOf, pickConcept } from
  "../src/server/data/mine-concepts";
import { serviceRecords } from "../src/server/social-view-node";
import { CLIENT, jobWorld } from "./job-world";
import { payOrder, seedPreviews } from "./concept-seed";

// No pick without the print of what was shown, and a person is told.
type W = Awaited<ReturnType<typeof jobWorld>>;

describe("a preview that cannot be read, a pick with no print", () => {
  const rows = async () => (await serviceRecords()!.list<{ kind: string;
    reasons: string[] }>("senior-queue")).map((x) => String(x.value.reasons));
  let two: W;
  beforeAll(async () => {
    two = await jobWorld();
    await seedPreviews(two.kit, two.job);
    await payOrder(two.kit, two.orderId);
  }, 120_000);
  afterAll(async () => { await two?.kit.close(); });

  it("files nothing for a pick with no print, and one row", async () => {
    const r = await pickConcept(two.owner, CLIENT, two.orderId,
      { concept: "idea-2", comments: "" });
    expect(r).toMatchObject({ ok: false, code: "changed" });
    expect((await two.kit.ports.store.get(CLIENT, "concept-pick",
      two.job)).ok).toBe(false);
    expect((await rows()).filter((x) => x.includes("idea-2")))
      .toHaveLength(1);
  });

  it("offers no pick of it and tells a person", async () => {
    const read = two.kit.ports.files.read;
    const doc = await two.kit.ports.store.list(CLIENT, "document",
      (d) => d.envelope.artifact === "concept-preview");
    if (!doc.ok) throw new Error(doc.message);
    const gone = (doc.records[0]!.record.body as { previews: { concept:
      string; image?: string }[] }).previews
      .find((p) => p.concept === "idea-4")!.image;
    two.kit.ports.files.read = async (c, ref) => ref === gone
      ? { ok: false, code: "not-found", message: "gone" } : read(c, ref);
    const v = await conceptsOf(two.owner, CLIENT, two.orderId);
    two.kit.ports.files.read = read;
    expect(v.ok && v.value.concepts.map((c) => c.id))
      .toEqual(["idea-1", "idea-2", "idea-3", "idea-5"]);
    expect((await rows()).filter((x) => x.includes("idea-4")))
      .toHaveLength(1);
  });
});
