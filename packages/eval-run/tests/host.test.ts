import { describe, expect, it } from "vitest";
import { recordingHost, type Action } from "../src";
import { loadFixture, withPath }
  from "../../contract/tests/marketing-fixture";

describe("the recording host", () => {
  it("records and answers a well-formed submit, keeps nothing",
    async () => {
      const acts: Action[] = [];
      const doc = withPath(loadFixture("client-brief"),
        "envelope.status", "draft") as Record<string, any>;
      for (const k of ["signOff", "approval", "clientApproval",
        "release"]) delete doc["envelope"][k];
      doc["envelope"]["reviews"] = [];
      const r = await recordingHost(acts).call("artifact_submit",
        { document: doc, as: "draft" });
      expect(r.ok).toBe(true);
      expect(acts[0]).toMatchObject({ name: "artifact_submit",
        accepted: true });
    });
  it("refuses a call out of its shape, as the real host does",
    async () => {
      const acts: Action[] = [];
      const r = await recordingHost(acts).call("task_update",
        { task: "t", status: "finished" });
      expect(r).toMatchObject({ ok: false, code: "invalid-input" });
      expect(acts[0]!.accepted).toBe(false);
    });
  it("records an escalation", async () => {
    const acts: Action[] = [];
    const r = await recordingHost(acts).call("escalate", { client: "c",
      to: "person",
      reason: "regulated-question", summary: "a claim needs the expert",
      urgent: false });
    expect(acts[0]!.name).toBe("escalate");
    expect(r.ok).toBe(true);
  });
  it("answers what has no data in a test as unavailable", async () => {
    const r = await recordingHost([]).call("artifact_read",
      { client: "c", artifact: "client-brief" });
    expect(r).toMatchObject({ ok: false, code: "unavailable" });
  });
  it("answers the web tools as unavailable in a test", async () => {
    const acts: Action[] = [];
    const r = await recordingHost(acts).call("web_read", { mode: "read",
      address: "https://example.com/" });
    expect(r).toMatchObject({ ok: false, code: "unavailable" });
    const c = await recordingHost(acts).call("web_capture",
      { address: "https://example.com/" });
    expect(c).toMatchObject({ ok: false, code: "unavailable" });
    expect(acts.map((a) => a.name)).toEqual(["web_read", "web_capture"]);
  });
});
