// A post LinkedIn took but did not name is not published again.
import { describe, expect, it } from "vitest";
import { at, CLIENT, empty, healthy, link, mkPost, rig } from "./kit";

const UNKNOWN = "outcome unknown: look at the account";

describe.each([["no identifier", {}],
  ["an unusable identifier", { "x-restli-id": "made" }]])(
  "a post accepted with %s", (_name, headers) => {
    it("is not sent a second time", async () => {
      let posts = 0;
      const r = rig([...healthy(), at("POST", "posts", () => {
        posts += 1;
        return empty(201, headers as Record<string, string>);
      })]);
      await link(r);
      const go = () => r.connector.publish(r.host.capabilities.worker,
        CLIENT, { idempotencyKey: "review-post-0001",
          post: mkPost("text", [], "Hello") } as never);
      expect(await go()).toMatchObject({ ok: false });
      expect(await go()).toMatchObject({ ok: false, message: UNKNOWN });
      expect(posts).toBe(1);
    });
  });
