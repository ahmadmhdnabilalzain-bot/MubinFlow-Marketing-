// A post's action names its calendar slot as the calendar writes it
// ("rim_202612_002"); its documents are filed with hyphens. A client's
// change must reach the maker either way, or it reaches nobody.
import { describe, expect, it } from "vitest";
import { marketingChanges } from "../../../src/marketing";
import { fx, uid } from "../kit";
import { document, peopleRig, setSwitch, storePost } from "./people-kit";

describe("a post sent back", () => {
  it("reaches the maker of its words, however the slot is written",
    async () => {
      const r = await peopleRig();
      await setSwitch(r, { planApproved: false });
      const post = fx("post", r.client, { id: uid(901), state: "ready",
        builtFrom: [{ artifact: "copy-deliverable", version: 1 }] });
      await r.host.ports.store.create(r.client, "post", post);
      const act = await storePost(r, 1,
        { item: { type: "calendar-slot", id: "rim_202612_002" } });
      const d = { ...document("copy-deliverable", r.client,
        { signOff: { by: "creative-director", date: "2026-12-05" } }),
      key: "rim-202612-002" };
      const made = await r.host.ports.store.create(r.client, "document",
        d as any);
      expect(made.ok).toBe(true);
      const asked = await marketingChanges(r.ports as any).ask({
        session: r.owner, client: r.client, id: uid(500),
        about: { type: "piece", action: act.id },
        wordsData: "Say seven, not eight." });
      expect(asked).toMatchObject({ ok: true });
      const docs: any = await r.host.ports.store.list(r.client, "document");
      expect(docs.records[0].record.envelope.status)
        .toBe("changes-requested");
      const rows: any = await r.host.ports.store.list(r.client, "alarm");
      expect(rows.records.map((x: any) => x.record.subject)
        .filter((s: string) => s.startsWith("sent back "))).toEqual([]);
    });
});
