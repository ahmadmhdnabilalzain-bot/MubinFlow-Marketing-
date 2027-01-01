// A still that waits for the client's own photo: the order rules remind
// them of it by name, and stop once they have sent it.
import { describe, expect, it } from "vitest";
import { marketingAwaitedFiles } from "@payroll/marketing/marketing";
import { clientFileWatch } from "../src/client-file-watch";

const C = "c-1", JOB = "C-0001-J001";
const plan = (version: number, file: string) => ({
  jobNumber: JOB, key: "k1", period: "2026-12-01-31d",
  envelope: { artifact: "production-plan", status: "signed-off", version,
    date: "2026-12-06" },
  body: { routes: [{ route: "supplied-by-client", file }] } });

function store(sent: string[], closed = false) {
  const rows: Record<string, object[]> = {
    document: [plan(1, "old.jpg"), plan(2, "Shop Front.jpg")],
    job: [{ number: JOB, order: "order-1" }],
    "job-history": closed
      ? [{ jobNumber: JOB, seq: 1, kind: "closed", at: "2026-12-07" }] : [],
    "intake-chat": [{ uploads: sent.map((name) => ({ name,
      at: "2026-12-08T09:00:00Z" })) }],
    "asset-record": [] };
  return { list: async (_c: string, n: string,
    f: (r: unknown) => boolean = () => true) => ({ ok: true,
    records: rows[n]!.filter(f).map((record) => ({ record })) }) } as never;
}

describe("an order waiting for the client's photo", () => {
  it("owes the file of the latest signed plan, by name", async () => {
    const [f] = await clientFileWatch(store([])).facts(C);
    expect(f).toMatchObject({ order: "order-1", job: JOB, paid: true,
      waiting: true, waitingSince: "2026-12-06T00:00:00+04:00" });
    expect(f!.owes!.en).toBe("send us your file Shop Front.jpg");
  });
  it("owes nothing once it is sent, or the job is closed", async () => {
    const sent = store(["shop front.JPG"]);
    expect(await clientFileWatch(sent).facts(C)).toEqual([]);
    expect((await marketingAwaitedFiles(sent, C)).files).toEqual([]);
    expect(await clientFileWatch(store([], true)).facts(C)).toEqual([]);
  });
});
