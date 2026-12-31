// A part of a post that cannot go back as the post names it: the signed
// version that replaced it goes back to its maker, with the words.
import { createCited }
  from "../../marketing/tests/marketing/services/inputs-kit";
import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  marketingPeriodAt, marketingRequestRevision,
} from "@payroll/marketing/marketing";
import { CLIENT, month, reached } from "./sent-back-rig";

describe("a post whose copy was replaced since", () => {
  it.each(["fix the caption", "صلحوا الكلام تحت الصورة"])(
    "the current copy goes to its maker: %s", async (words) => {
      const m = await month();
      const own = await m.ownPost();
      const first = (await own.asked())!;
      const found = await m.store.list(CLIENT, "document", (d) =>
        d.envelope.artifact === "copy-deliverable" && d.key === own.key);
      if (!found.ok) throw new Error(found.message);
      const { record, version } = found.records[0]!;
      await m.store.replace(CLIENT, "document", { ...record,
        envelope: { ...record.envelope, status: "superseded" } }, version);
      await createCited(m.store, CLIENT,
      { ...record,
        envelope: { ...record.envelope, version: 2 } } as never);
      const period = (await marketingPeriodAt(m.store, CLIENT,
        "2026-12-07"))!;
      const from = m.prompts.length;
      expect(await marketingRequestRevision(
        { store: m.store, changes: m.changes },
        { client: CLIENT, period, piece: first.post, action: first.action,
          id: randomUUID(), session: m.session, words, chosen: "minor" }))
        .toMatchObject({ ok: true });
      await m.ticks();
      expect((await reached(m, words, from)).makers)
        .toBeGreaterThanOrEqual(2);
    }, 300_000);
});
