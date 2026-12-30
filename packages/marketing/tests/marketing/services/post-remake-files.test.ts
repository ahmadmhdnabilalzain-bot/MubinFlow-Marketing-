// A post is put together only from files made for the versions it names:
// an old slide never goes with a new design.
import { createCited } from "./inputs-kit";
import { describe, expect, it } from "vitest";
import {
  marketingMakePosts, marketingPieceIdOf, marketingRecordAct,
} from "../../../src/marketing";
import { document, peopleRig } from "./people-kit";

const KEY = "rim-202702-001";
const SIGNED = { signOff: { by: "creative-director", date: "2026-12-05" } };

async function world() {
  const r = await peopleRig();
  const S = r.host.ports.store;
  const put = async (name: string, more: object = {}, key = KEY) => {
    const d: any = document(name, r.client, more);
    const w = await createCited(S, r.client,
    { ...d,
      key: name === "content-calendar" ? d.key : key } as never);
    if (!w.ok) throw new Error(w.message);
  };
  await put("content-calendar", { status: "released", clientApproval: {
    name: "Sam Owner", role: "founder", date: "2026-12-05",
    proof: "signed in" }, release: { by: "Sam Owner", date: "2026-12-05",
    level: 1 } });
  await put("design-deliverable");
  await put("copy-deliverable", SIGNED);
  const slide = (n: number, file: string, of?: number) =>
    marketingRecordAct(S, { ...of ? { docVersion: of } : {},
    client: r.client, piece: marketingPieceIdOf(r.client, KEY, "slot"),
    pass: "video-deliverable", n, act: "export", engine: "resolve",
    device: "test", machineMs: 1, file: `${r.client}/media/${file}.jpg`,
    profile: "instagram.carousel-item", outcome: "done",
    at: "2026-12-06T09:00:00Z" });
  const post = async () => {
    const l = await S.list(r.client, "post");
    return l.ok ? l.records[0] : undefined;
  };
  return { r, S, put, slide, post,
    make: () => marketingMakePosts(S as never, r.client) };
}

describe("a new version of a carousel", () => {
  it("waits for its own files, with a row, and takes only them",
    async () => {
      const w = await world();
      await w.slide(1, "old-a", 1);
      await w.slide(2, "old-b", 1);
      await w.make();
      const had = (await w.post())!;
      expect(had.record.media).toHaveLength(2);
      await w.S.replace(w.r.client, "post",
        { ...had.record, state: "changes-requested" }, had.version);
      await w.put("design-deliverable", { version: 2 });
      await w.make();
      expect((await w.post())!.record.state).toBe("changes-requested");
      const rows = await w.S.list(w.r.client, "alarm",
        (a) => a.subject.startsWith("export "));
      expect(rows.ok && rows.records).toHaveLength(1);
      await w.slide(3, "new-a", 2);
      await w.make();
      expect((await w.post())!.record.media)
        .toEqual([`${w.r.client}/media/new-a.jpg`]);
    });
});

describe("an export that names no version", () => {
  it("is not used: the post waits, with a row", async () => {
    const w = await world();
    await w.slide(1, "whose");
    const made = await w.make();
    expect(made.map((m) => m.why).join()).toContain("version on record");
    expect(await w.post()).toBeUndefined();
    const rows = await w.S.list(w.r.client, "alarm",
      (a) => a.subject.startsWith("export "));
    expect(rows.ok && rows.records).toHaveLength(1);
  });
});
