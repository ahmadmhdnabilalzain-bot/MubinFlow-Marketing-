// Only a post cleared to go out is published: any other state sends
// nothing, before a session is opened or a call made.
import { describe, expect, it } from "vitest";
import { CLIENT, mkPost, rig } from "./kit";

describe.each(["draft", "changes-requested"])("a %s post", (state) => {
  it("is not published and nothing is sent", async () => {
    const r = rig();
    const a = await r.connector.publish(r.host.capabilities.worker,
      CLIENT, { idempotencyKey: "state-key-0001",
        post: { ...mkPost("text", [], "x"), state } } as never);
    expect(a).toMatchObject({ ok: false, code: "not-permitted" });
    expect((a as { message: string }).message).toContain("not approved");
    expect(r.seen).toHaveLength(0);
  });
});
