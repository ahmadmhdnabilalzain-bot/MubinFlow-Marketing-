// A Pin whose answer was lost, or met a server error, is not made a
// second time.
import { describe, expect, it } from "vitest";
import { BYTES, CLIENT, at, json, link, mkPost, passing, rig, store,
  writer } from "./kit";

async function setup(first: "lost" | 503) {
  const n = { sent: 0 };
  const flaky = at("POST", "pins", () => {
    n.sent += 1;
    if (n.sent > 1) return json(201, { id: "5002" });
    if (first === "lost") throw new Error("socket hang up");
    return json(503, { code: 1, message: "try later" });
  });
  const r = rig([flaky, ...writer().handlers], () => ({
    files: store({ "a.jpg": BYTES }), check: passing }));
  await link(r);
  const post = mkPost("image", ["a.jpg"], undefined, { boardId: "300" });
  const pub = () => r.connector.publish(r.host.capabilities.worker,
    CLIENT, { idempotencyKey: "key-once-0001", post: post as never });
  return { n, pub };
}

describe("a Pin whose outcome is not known", () => {
  for (const first of ["lost", 503] as const) {
    it(`is not sent again (${first})`, async () => {
      const { n, pub } = await setup(first);
      expect((await pub() as any).ok).toBe(false);
      const again: any = await pub();
      expect(again.ok).toBe(false);
      expect(again.message).toContain("was not seen");
      expect(n.sent).toBe(1);
    });
  }
});
