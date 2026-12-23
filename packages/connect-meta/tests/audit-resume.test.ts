// A film whose upload stopped is uploaded before it is published.
import { describe, expect, it } from "vitest";
import {
  at, CLIENT, fbMeta, files, igMeta, link, mkPost, rig, store,
} from "./wkit";

const ok = async () => ({ ok: true as const });
const build = (handlers: any[], refs: string[]) => rig(handlers,
  undefined, () => ({ files: files(store(...refs)), check: ok,
    polls: { max: 2, everyMs: 1 }, sleep: async () => {} }));
const pub = (r: any, post: unknown, key: string) => r.connector.publish(
  r.host.capabilities.worker, CLIENT, { idempotencyKey: key, post });

/** Fails the first upload with no answer, then behaves. */
const flaky = (path: RegExp) => {
  const s = { broken: true, tries: 0 };
  const h = at("POST", path, () => {
    s.tries += 1;
    if (s.broken) throw new Error("socket closed");
    return undefined;
  });
  return { s, h };
};

describe("an upload that stopped part-way", () => {
  it("Instagram: the same container gets its film, then publishes",
    async () => {
      const m = igMeta();
      const f = flaky(/^\/ig-api-upload\//);
      const r = build([f.h, ...m.handlers], ["r.mp4"]);
      await link(r);
      const post = mkPost("instagram", "short-video", ["r.mp4"], "Reel");
      expect(await pub(r, post, "audit-ig-0001")).toMatchObject(
        { ok: false });
      f.s.broken = false;
      expect(await pub(r, post, "audit-ig-0001")).toMatchObject(
        { ok: true });
      expect(f.s.tries).toBe(2);
      expect(m.seen.containers).toHaveLength(1);
    });
  it("Facebook reel: the film is sent again before the finish",
    async () => {
      const m = fbMeta();
      const f = flaky(/^\/video-upload\//);
      const r = build([f.h, ...m.handlers], ["r.mp4"]);
      await link(r, "facebook");
      const post = mkPost("facebook", "short-video", ["r.mp4"], "Reel");
      expect(await pub(r, post, "audit-fb-0001")).toMatchObject(
        { ok: false });
      f.s.broken = false;
      expect(await pub(r, post, "audit-fb-0001")).toMatchObject(
        { ok: true });
      expect(f.s.tries).toBe(2);
      expect(m.seen.posts.filter((p) => p.path.endsWith(":start")))
        .toHaveLength(1);
    });
});
