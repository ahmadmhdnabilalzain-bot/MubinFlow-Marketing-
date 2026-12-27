// A send that is not made at its date is never silent: whatever the
// platform or our own checks say, one row stands with the reason.
import { describe, expect, it } from "vitest";
import { postAction, release, workerHost } from "./worker-kit";

const CODES = ["invalid-input", "not-permitted", "operation-not-offered",
  "not-linked", "client-mismatch", "not-found", "idempotency-conflict",
  "token-lapsed", "platform-error"];

describe("a send that is refused", () => {
  it.each(CODES)("leaves one row saying %s", async (code) => {
    const h = await workerHost({ retry: [] });
    const a = await postAction(h, 1);
    await release(h, 901, [a]);
    h.conn.failNext({ platform: "instagram", op: "publish",
      code: code as never });
    const got: any = await h.worker.runClient({ client: h.client });
    expect(got.results[0].outcome).not.toBe("done");
    await h.worker.runClient({ client: h.client });
    const rows: any = await h.s.list(h.client, "alarm",
      (x) => x.subject === `send ${a.id}`);
    expect(rows.records.map((x: any) => [x.record.owner,
      x.record.figures.includes(got.results[0].code)]))
      .toEqual([["account-manager", true]]);
  });
});
