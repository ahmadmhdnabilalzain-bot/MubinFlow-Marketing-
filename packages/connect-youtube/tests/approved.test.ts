// The publisher itself refuses a post that is not approved, whoever
// calls it, and asks the platform nothing.
import { describe, expect, it } from "vitest";
import { CLIENT, rig } from "./kit";
import { mkPost } from "./wkit";

describe("a post that is not approved", () => {
  for (const state of ["draft", "changes-requested", "public", "failed",
    "removed"]) {
    it(`in state ${state} is refused before any request`, async () => {
      const r = await rig();
      const before = r.seen.length;
      const post = { ...mkPost("long-video", ["f.mp4"], "Rye."), state,
        ...(state === "public" || state === "removed"
          ? { platformPostId: "123" } : {}) };
      const out: any = await r.connector.publish(
        r.host.capabilities.worker, CLIENT,
        { idempotencyKey: "key-approved-1", post } as never);
      expect(out).toMatchObject({ ok: false, code: "not-permitted" });
      expect(r.seen).toHaveLength(before);
    });
  }
});
