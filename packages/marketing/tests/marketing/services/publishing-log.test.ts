import { describe, expect, it } from "vitest";
import { MarketingPublishingLog } from "@payroll/contract";
import { marketingPublishingLog } from "../../../src/marketing";

const AT = "2026-12-11T10:00:00.000Z";
const post = (id: string, state = "public") => ({ id, client: "c1",
  platform: "instagram", kind: "image", builtFrom: [{ artifact:
    "content-calendar", version: 1 }, { artifact: "copy-deliverable",
    version: 2 }], media: ["c1/media/a.jpg"], words: "Hello\n\nمرحبا",
  dueAt: "2026-12-11T08:00:00.000Z", state, platformPostId: "p-1",
  publishedAt: AT, platformFields: {} });
const action = (id: string) => ({ id: `a-${id}`, client: "c1",
  payload: { type: "post", ref: id }, item: { type: "calendar-slot",
    id: "slot-1" }, allowedBy: { by: "person", release: "r1" } });
const release = { id: "r1", client: "c1", by: { userId: "u", name: "Owner",
  role: "client-owner" }, at: "2026-12-11T07:00:00.000Z" };

function store(posts: unknown[]) {
  const docs: any[] = [];
  const rows: Record<string, unknown[]> = { post: posts, action:
    posts.map((p: any) => action(p.id)), release: [release],
  document: docs };
  return { docs, s: {
    list: async (_c: string, k: string) => ({ ok: true, records:
      (rows[k] ?? []).map((record) => ({ record, version: 1 })) }),
    create: async (_c: string, _k: string, d: unknown) => {
      docs.push(d); return { ok: true, version: 1 }; } } as any };
}

describe("publishing emits the log", () => {
  it("writes a valid log for public posts, once per set of posts",
    async () => {
      const { docs, s } = store([post("p1")]);
      expect(await marketingPublishingLog(s, "c1", AT)).toBe(1);
      const parsed = MarketingPublishingLog.safeParse({ envelope:
        docs[0].envelope, body: docs[0].body });
      expect(parsed.success ? "" : parsed.error.message).toBe("");
      expect(docs[0].body.contentAsPublished[0].captionLanguages)
        .toBe("both");
      expect(await marketingPublishingLog(s, "c1", AT)).toBeUndefined();
      expect(docs).toHaveLength(1);
    });
  it("writes nothing while no post is public", async () => {
    const { docs, s } = store([post("p1", "ready")]);
    expect(await marketingPublishingLog(s, "c1", AT)).toBeUndefined();
    expect(docs).toEqual([]);
  });
});
