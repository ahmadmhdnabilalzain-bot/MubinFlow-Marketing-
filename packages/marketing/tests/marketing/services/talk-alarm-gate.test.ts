// An open alarm talk holds its order's delivery and closing, never the
// next post: the posting worker runs a due one while the talk is open.
import { describe, expect, it } from "vitest";
import {
  marketingAlarmUp, marketingTalkHold,
} from "../../../src/marketing";
import { postAction, release, workerHost } from "./worker-kit";

const AT = "2026-12-06T09:00:00.000Z";

describe("a late post's alarm talk not yet confirmed", () => {
  it("holds the month's order and lets the next post go out", async () => {
    const h = await workerHost();
    const job = "C-0001-J001";
    await marketingAlarmUp(h.s, { client: h.client, kind: "post-behind",
      subject: "p-late",
      piece: "p-late", jobNumber: job, owner: "account-manager",
      raisedAt: AT, answerBy: AT, escalatedAt: AT,
      escalatedTo: "operations-manager",
      figures: "20 percent under the path",
      clientWords: "A post ran behind." }, AT);
    const next = await postAction(h, 1);
    await release(h, 901, [next]);
    const r = await h.worker.runClient({ client: h.client }) as any;
    expect(r.results.map((x: any) => x.outcome)).toEqual(["done"]);
    const post = await h.s.get(h.client, "post", next.payload.ref) as any;
    expect(post.record.state).toBe("public");
    expect(await marketingTalkHold(h.s, h.client, job))
      .toContain("not confirmed");
  });
});
