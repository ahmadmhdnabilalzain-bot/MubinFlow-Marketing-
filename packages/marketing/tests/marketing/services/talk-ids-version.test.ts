// A version filed by `artifact_submit` carries its task's order, so two
// orders' versions of one artifact, period and key stand side by side.
import { afterEach, describe, expect, it } from "vitest";
import {
  CLIENT, RIG, m2aRig, runFor, storeDoc, submission,
} from "./m2a-kit";

const DOC = "creative-direction";
const JOBS = ["C-0001-J001", "C-0001-J002"];
afterEach(() => { delete RIG.job; });

describe("the order a filed version carries", () => {
  it("lets each order file its own version 2", async () => {
    RIG.job = JOBS[0]!;
    const r = await m2aRig();
    const made = await r.ports.store.create(CLIENT, "job", {
      client: CLIENT, number: JOBS[1], n: 2, kind: "website",
      title: "Order", openedBy: { kind: "system", id: "test" },
      openedAt: "2026-12-01T00:00:00Z" } as never);
    expect(made.ok).toBe(true);
    for (const job of JOBS) {
      RIG.job = job;
      await storeDoc(r, DOC, 1, "draft", {}, CLIENT, true);
      const h = await runFor(r, "creative-director", "submit", DOC, 1,
        { key: job.toLowerCase() });
      const a = await h.host.call("artifact_submit" as never, submission(
        DOC, 2, "draft", CLIENT, true) as never) as
        { ok: boolean; message: string };
      expect(a.ok, `${job}: ${a.message}`).toBe(true);
    }
    const l = await r.ports.store.list(CLIENT, "document",
      (d) => d.envelope.artifact === DOC && d.envelope.version === 2);
    expect(l.ok && l.records.map((x) => x.record.jobNumber).sort())
      .toEqual(JOBS);
  });
});
