// A pulled slot is not sent: its due action waits, and says nothing.
import { describe, expect, it } from "vitest";
import { createCited } from "./inputs-kit";
import { document } from "./people-kit";
import { postAction, release, stored, workerHost } from "./worker-kit";

describe("the send of a pulled slot", () => {
  it.each([["pulled", "put-back:slot-gone", 0], ["planned", "done", 1]])(
    "where the calendar says %s", async (status, said, acted) => {
      const h = await workerHost();
      const cal: any = document("content-calendar", h.client, {});
      cal.body.postAssetsAndApprovals[0].publishStatus = status;
      const w = await createCited(h.s, h.client, cal as never);
      expect(w).toMatchObject({ ok: true });
      const a = await postAction(h, 1, { item: { type: "calendar-slot",
        id: cal.body.postSlots[0].id.replaceAll("_", "-") } });
      await release(h, 901, [a]);
      const r = await h.worker.runClient({ client: h.client }) as any;
      expect(r.results.map((x: any) => [x.outcome, x.outcome === "done"
        ? undefined : x.code].filter(Boolean).join(":"))).toEqual([said]);
      expect(h.conn.actedCount()).toBe(acted);
      expect((await stored(h, a.id)).state)
        .toBe(acted ? "done" : "stored");
      const rows = await h.s.list(h.client, "alarm") as any;
      expect(rows.records).toEqual([]);
    });
});
