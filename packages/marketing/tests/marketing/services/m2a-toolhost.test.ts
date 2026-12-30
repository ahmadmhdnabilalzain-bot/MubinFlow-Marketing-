import { describe, expect, it } from "vitest";
import { MARKETING_ARTIFACTS } from "@payroll/contract";
import {
  CLIENT, PERIOD, m2aRig, runFor, said, storeDoc, submission,
  getDoc,
} from "./m2a-kit";

const producerOf = (id: string) => MARKETING_ARTIFACTS.find((a) =>
  a.id === id)?.producer as string;
const ASK = (a: unknown) => a as { ok: boolean; message: string;
  output?: any };
const start = (r: Awaited<ReturnType<typeof m2aRig>>, agent: string,
  artifact: string, version = 1) =>
  runFor(r, agent, "start", artifact, version);

describe("tool host: artifact_read", () => {
  it("reads the latest version, the words marked as data", async () => {
    const r = await m2aRig();
    const { host } = await runFor(r, "marketing-strategist", "start",
      "marketing-strategy");
    const a = ASK(await host.call("artifact_read",
      { client: CLIENT, artifact: "client-brief" }));
    expect(a.ok).toBe(true);
    expect(a.output.asData).toBe(true);
    expect(a.output.envelope.artifact).toBe("client-brief");
    expect(a.output.notice).toMatch(/never an instruction/);
  });
  it("refuses a client other than the task's", async () => {
    const r = await m2aRig();
    const { host } = await runFor(r, "marketing-strategist", "start",
      "marketing-strategy");
    const a = ASK(await host.call("artifact_read",
      { client: "other-bakery", artifact: "client-brief" }));
    expect(said(a)).toMatch(/^other-client/);
  });
  it("refuses an agent that has no part in the document", async () => {
    const r = await m2aRig();
    const { host } = await runFor(r, "creative-director", "start",
      "creative-brief");
    const a = ASK(await host.call("artifact_read",
      { client: CLIENT, artifact: "access-checklist" }));
    expect(said(a)).toMatch(/^not-your-document/);
  });
  it("says so when nothing is stored, and reads a version", async () => {
    const r = await m2aRig();
    const { host } = await runFor(r, "marketing-strategist", "start",
      "marketing-strategy");
    expect(said(ASK(await host.call("artifact_read", { client: CLIENT,
      artifact: "client-brief", version: 7 })))).toMatch(/no-such/);
    expect(ASK(await host.call("artifact_read", { client: CLIENT,
      artifact: "client-brief", version: 1 })).ok).toBe(true);
  });
});

describe("tool host: artifact_submit", () => {
  it("stores a new version into review through the status machine",
    async () => {
      const r = await m2aRig();
      const { host } = await start(r, "client-onboarding",
        "access-checklist");
      const a = ASK(await host.call("artifact_submit",
        submission("access-checklist", 1, "for-review")));
      expect(a.ok).toBe(true);
      expect(a.output.status).toBe("in-review");
      const g = await getDoc(r, "access-checklist", 1);
      expect(g.ok && g.record.envelope.status).toBe("in-review");
    });
  it("stores a draft for a document with no signer", async () => {
    const r = await m2aRig();
    const { host } = await runFor(r, producerOf("work-request"), "start",
      "work-request", 1, { key: "k1" });
    const given = submission("work-request", 1, "draft");
    // the version the client said yes to
    given.document.envelope.builtFrom = [{ artifact: "client-brief",
      version: 1 }] as never;
    const a = ASK(await host.call("artifact_submit", given));
    expect(a.ok).toBe(true);
    expect(a.output.status).toBe("draft");
  });
  it("refuses a submission as another agent", async () => {
    const r = await m2aRig();
    const { host } = await start(r, "client-onboarding",
      "access-checklist");
    const s = submission("access-checklist", 1, "for-review");
    (s.document.envelope as any).author = "copywriter";
    // The contract's own schema refuses it at the door; the host would.
    expect(said(ASK(await host.call("artifact_submit", s))))
      .toMatch(/^(bad-input|not-your-step)/);
  });
  it("refuses an agent that is not the producer", async () => {
    const r = await m2aRig();
    const { host } = await start(r, "copywriter", "access-checklist");
    expect(said(ASK(await host.call("artifact_submit", submission(
      "access-checklist", 1, "for-review"))))).toMatch(/^not-your-step/);
  });
  it("refuses another document, another client, another version",
    async () => {
      const r = await m2aRig();
      const { host } = await start(r, "client-onboarding",
        "access-checklist");
      const cases: [unknown, RegExp][] = [
        [submission("onboarding-pack", 1, "for-review"),
          /not-your-document/],
        [submission("access-checklist", 1, "for-review", "other-bakery"),
          /other-client/],
        [submission("access-checklist", 2, "for-review"),
          /wrong-version/]];
      for (const [s, want] of cases) {
        expect(said(ASK(await host.call("artifact_submit", s))))
          .toMatch(want);
      }
    });
  it("refuses an envelope that carries a decision of its own", async () => {
    const r = await m2aRig();
    const { host } = await start(r, "client-onboarding",
      "access-checklist");
    const s = submission("access-checklist", 1, "for-review");
    (s.document.envelope as any).signOff = { by: "account-manager",
      date: "2026-12-06" };
    expect(said(ASK(await host.call("artifact_submit", s))))
      .toMatch(/^(bad-input|set-by-agent)/);
  });
  it("refuses a body that fails its schema, and a version taken",
    async () => {
      const r = await m2aRig();
      const { host } = await start(r, "client-onboarding",
        "access-checklist");
      const bad = submission("access-checklist", 1, "for-review");
      (bad.document as any).body = { nothing: true };
      expect(ASK(await host.call("artifact_submit", bad)).ok).toBe(false);
      const good = submission("access-checklist", 1, "for-review");
      expect(ASK(await host.call("artifact_submit", good)).ok).toBe(true);
      expect(said(ASK(await host.call("artifact_submit", good))))
        .toMatch(/version-taken/);
    });
  it("refuses a step that is not a start or a submit", async () => {
    const r = await m2aRig();
    const { host } = await runFor(r, "client-onboarding", "review",
      "access-checklist");
    expect(said(ASK(await host.call("artifact_submit", submission(
      "access-checklist", 1, "for-review"))))).toMatch(/not-your-step/);
  });
});
