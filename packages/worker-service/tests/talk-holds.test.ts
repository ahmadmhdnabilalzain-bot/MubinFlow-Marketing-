// A release a talk held goes by itself at the next clock step once the
// talk is confirmed; while held it has one row to the Account Manager.
import { marketingTalkOpen } from "@payroll/engine/marketing";
import { describe, expect, it } from "vitest";
import { peopleRig, storePlanDocs } from
  "../../marketing/tests/marketing/services/people-kit";
import { memoryRecords } from "../src/records";
import { talkHoldsStep } from "../src/talk-holds";

const AT = "2026-12-05T09:00:00Z";

describe("the clock step for held releases", () => {
  it("files one row, then releases with the kept yes", async () => {
    const r = await peopleRig();
    const s = r.host.ports.store;
    const records = memoryRecords();
    await storePlanDocs(r, ["client-brief"]);
    const t = { ...marketingTalkOpen({ id: "talk-1", client: r.client,
      n: 1, channel: "consult", opener: "copywriter",
      to: "creative-director", askerTask: "a1", consultTask: "c1",
      question: "Which offer?" }, AT),
    ref: { artifact: "client-brief", version: 1 } };
    await s.create(r.client, "consult", t);
    const i = { session: r.owner, client: r.client,
      artifact: "client-brief", version: 1 };
    await r.queue.approveDocument(i);
    await r.queue.releaseDocument(i);
    const step = () => talkHoldsStep(r.ports as never, records, r.client,
      "2026-12-06", AT);
    const rows = async () => (await records.list<{ status: string;
      seat: string }>("senior-queue")).map((x) => x.value);
    expect(await step()).toEqual([]);
    expect(await step()).toEqual([]);
    expect(await rows()).toMatchObject([{ status: "open",
      seat: "account-manager" }]);
    const g: any = await s.get(r.client, "consult", "talk-1");
    await s.replace(r.client, "consult", { ...g.record,
      state: "confirmed", answer: "Yes.", answeredAt: AT }, g.version);
    expect(await step()).toEqual(["client-brief/1/-"]);
    const d: any = await s.list(r.client, "document",
      (x) => x.envelope.artifact === "client-brief");
    expect(d.records[0].record.envelope.status).toBe("released");
    expect(d.records[0].record.releaseAsked).toBeUndefined();
    expect(await rows()).toMatchObject([{ status: "closed" }]);
  });
});
