// A social order of 12 and of 24 still posts: each still type once our
// designer's and once the client's own photo, through the real step
// loop and tools with scripted seats: planned, designed, exported,
// released and made a post due at its slot. STILL_JOURNEY_OUT=<file>
// keeps the run.
import { describe, expect, it } from "vitest";
import {
  marketingAwaitedFiles, marketingMakePosts, marketingPieceIdOf,
  marketingRecordAct, marketingRecordUpload,
} from "../../../src/marketing";
import { marketingConsentLift } from
  "../../../src/marketing/services/consent-lift";
import { CLIENT } from "./m2a-kit";
import {
  job, keysOf, listed, rig, say, slot, walk,
} from "./still-kit";
import { put } from "./w1-kit";

describe.each([12, 24])("an order of %i still posts", (count) => {
  const slots = Array.from({ length: count }, (_, i) => slot(i));
  const ours = slots.filter((s) => !s.theirs).map((s) => s.key);

  it("posts every slot, the client's own photos once they come",
    async () => {
      const r = await rig(count);
      await walk(r);
      await marketingMakePosts(r.ports.store as never, CLIENT);
      // every slot is planned; only our own designs can be made yet
      expect(await keysOf(r, "production-plan"))
        .toEqual(slots.map((s) => s.key));
      expect(await keysOf(r, "design-deliverable")).toEqual(ours);
      expect(await listed(r, "post")).toHaveLength(ours.length);
      const waits = await marketingAwaitedFiles(r.ports.store, CLIENT);
      expect(waits.files.map((f) => f.file).sort())
        .toEqual(slots.filter((s) => s.theirs).map((s) => s.file));
      const exports = async () => (await listed(r, "alarm"))
        .filter((a: any) => String(a.subject).startsWith("export "));
      expect(await exports()).toEqual([]);
      say(`${count} posts: ${ours.length} made; waiting on the client for `
        + waits.files.map((f) => f.file).sort().join(", "));

      for (const s of slots.filter((x) => x.theirs)) {
        const sent = await marketingRecordUpload(r.ports.store, {
          client: CLIENT, jobNumber: "C-0001-J001", name: s.file,
          bytes: new TextEncoder().encode(s.file),
          at: "2026-12-07T09:00:00Z" });
        expect(sent.ok).toBe(true);
      }
      r.host.test.clock.set("2026-12-07T10:00:00.000Z");
      await walk(r);
      await marketingMakePosts(r.ports.store as never, CLIENT);
      expect(r.refused).toEqual([]);
      const posts = await listed(r, "post");
      expect(posts).toHaveLength(count);
      for (const p of posts) expect(p.media, p.id).toHaveLength(1);
      const due = (await listed(r, "action"))
        .filter((a: any) => a.payload.type === "post");
      expect(due).toHaveLength(count);
      for (const p of posts) {
        expect(due.find((a: any) => a.payload.ref === p.id)?.dueAt, p.id)
          .toBe(p.dueAt);
      }
      expect(await exports()).toEqual([]);
      say(`after the photos: ${posts.length} posts, each with its file and `
        + `due at its slot; export rows: ${(await exports()).length}`);
    }, 600_000);
});

describe("an order that ran before a still had a plan", () => {
  it("makes its signed design anew once the plan is signed", async () => {
    const r = await rig(1);
    const key = slot(0).key;
    await put(r, "copy-deliverable", "signed-off", {}, key);
    await put(r, "design-deliverable", "signed-off", {}, key);
    // an order that runs has its job
    await job(r);
    // the calendar was signed before a still had a plan: none is started
    expect(await keysOf(r, "production-plan")).toEqual([]);
    await walk(r);
    // the walk starts it by itself, from the calendar as it is filed
    expect((await listed(r, "document")).filter((d: any) =>
      d.envelope.artifact === "production-plan")
      .map((d: any) => [d.key, d.envelope.status]))
      .toEqual([[key, "signed-off"]]);
    await marketingMakePosts(r.ports.store as never, CLIENT);
    const designs = (await listed(r, "document")).filter((d: any) =>
      d.envelope.artifact === "design-deliverable");
    expect(designs.map((d: any) => d.envelope.version).sort())
      .toEqual([1, 2]);
    expect(r.refused).toEqual([]);
    const posts = await listed(r, "post");
    expect(posts).toHaveLength(1);
    expect(posts[0].media).toHaveLength(1);
    expect((await listed(r, "alarm")).filter((a: any) =>
      String(a.subject).startsWith("export "))).toEqual([]);
    say("a signed design with no plan: planned, made anew as v2, posted");
  }, 600_000);
});

describe("an export that really fails", () => {
  it("still opens the account manager's row, which closes", async () => {
    const r = await rig(1, true);
    await walk(r);
    await marketingMakePosts(r.ports.store as never, CLIENT);
    // the export did not finish: no file is on record
    expect(r.refused).toHaveLength(1);
    const row = async () => (await listed(r, "alarm")).find((a: any) =>
      String(a.subject).startsWith("export "));
    const first = await row();
    expect(first).toBeDefined();
    expect(first.closedAt).toBeUndefined();
    const key = slot(0).key;
    const made = await marketingRecordAct(r.ports.store, { client: CLIENT,
      piece: marketingPieceIdOf(CLIENT, key, "slot"),
      pass: "video-deliverable", n: 9, act: "export-picture",
      engine: "resolve", device: "t", machineMs: 1,
      file: `${CLIENT}/media/${key}.jpg`, docVersion: 1,
      profile: "instagram.carousel-item", outcome: "done",
      at: "2026-12-07T09:00:00Z" });
    expect(made.ok ? "" : made.message).toBe("");
    await marketingMakePosts(r.ports.store as never, CLIENT);
    expect(await listed(r, "post")).toHaveLength(1);
    // the daily pass over the rows, as the service runs it
    await marketingConsentLift(r.ports.store, CLIENT,
      "2026-12-07T10:00:00Z");
    expect((await row()).closedAt).toBeDefined();
    say("a failed export: the row opened, and closed once exported");
  }, 600_000);
});
