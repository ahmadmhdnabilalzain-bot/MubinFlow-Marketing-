import { describe, expect, it } from "vitest";
import { said, submission } from "./m2a-kit";
import { ask, maker, scene, t9Rig, type T9Rig, type T9Options } from "./t9-kit";

const final = { mode: "final", times: undefined };

async function finalOf(r: T9Rig) {
  const { host } = await maker(r);
  const a = ask(await host.call("media_render", { ...scene(), ...final }));
  expect(a.ok).toBe(true);
  return a.output;
}

describe("media_render: the final", () => {
  it("analyses it, asks the viewer, stores both, and says what each found",
    async () => {
      const r = await t9Rig();
      const o = await finalOf(r);
      expect(o.fileHash).toMatch(/^[0-9a-f]{64}$/);
      expect(o.checks.analysis).toBe("stored");
      expect(o.checks.viewer).toBe("reported");
      expect(o.checks.answers).toHaveLength(8);
      const l = await r.ports.store.list("demo-bakery", "analysis");
      const a = (l as any).records[0].record;
      expect(a.file).toBe(o.file);
      expect(a.parts.viewerReport.status).toBe("present");
      expect(a.parts.viewerReport.report.file).toBe(o.file);
    });
  it("never reads a question the viewer did not answer as passed",
    async () => {
      const r = await t9Rig({ viewer: { deaf: true } });
      const o = await finalOf(r);
      const no = o.checks.answers.filter((x: any) =>
        x.result === "not answered");
      expect(no.map((x: any) => x.question).sort()).toEqual(
        ["lips-and-sound", "music-mood-and-tempo",
          "names-and-prices-said", "voice-tone",
          "words-on-screen-readable"]);
      for (const x of no) {
        expect(x.problemFound).toBeUndefined();
        expect(x.confidence).toBeUndefined();
      }
    });
  it("says so when the viewer is off, and still renders", async () => {
    const r = await t9Rig({ viewer: { off: true } });
    const o = await finalOf(r);
    expect(o.file).toBeDefined();
    expect(o.checks).toMatchObject({ analysis: "stored",
      viewer: "not-available" });
    expect(o.checks.viewerWhy).toMatch(/off/);
  });
  it("refuses a report that is for another file", async () => {
    const r = await t9Rig({ viewer: { wrongFile: true } });
    expect((await finalOf(r)).checks.viewer).toBe("not-available");
  });
  it("says so when there is no analysis, and stores none", async () => {
    const r = await t9Rig({ media: { noAnalysis: true } });
    const o = await finalOf(r);
    expect(o.checks.analysis).toBe("not-available");
    const l = await r.ports.store.list("demo-bakery", "analysis");
    expect((l as any).records).toHaveLength(0);
  });
  it("gives no hash and no checks for stills or a draft", async () => {
    const r = await t9Rig();
    const { host } = await maker(r);
    for (const m of [scene(), { ...scene(), mode: "draft",
      times: undefined }]) {
      const a = ask(await host.call("media_render", m));
      expect(a.output.fileHash).toBeUndefined();
      expect(a.output.checks).toBeUndefined();
    }
  });
});

async function deliverable(r: T9Rig, hash: string | undefined,
  artifact = "video-deliverable") {
  const s = submission(artifact, 1, "draft", "demo-bakery", true);
  const body = s.document.body as any;
  const rows = artifact === "video-deliverable" ? body.files
    : body.assets.files;
  for (const f of rows) {
    if (hash === undefined) delete f.fileHash; else f.fileHash = hash;
  }
  const { host } = await r.run("graphic-designer", artifact);
  return ask(await host.call("artifact_submit", s));
}

const rig = (o: T9Options = {}) => t9Rig(o);

describe("artifact_submit: a deliverable cites what the host rendered", () => {
  it("accepts a video that cites the latest final, by its hash",
    async () => {
      const r = await rig();
      const o = await finalOf(r);
      const a = await deliverable(r, o.fileHash);
      expect(a.ok, a.message).toBe(true);
    });
  it("refuses a video with no final render", async () => {
    const r = await rig();
    expect(said(await deliverable(r, "a".repeat(64))))
      .toMatch(/^not-rendered: no final render/);
  });
  it("refuses a video that cites no hash", async () => {
    const r = await rig();
    await finalOf(r);
    expect(said(await deliverable(r, undefined)))
      .toMatch(/^not-rendered/);
  });
  it("refuses a hash that is not the file's", async () => {
    const r = await rig();
    await finalOf(r);
    expect(said(await deliverable(r, "b".repeat(64))))
      .toMatch(/^not-rendered: a file cited is not the latest final/);
  });
  it("refuses an earlier final once a later one exists", async () => {
    const r = await rig();
    const first = await finalOf(r);
    const second = await finalOf(r);
    expect(first.fileHash).not.toBe(second.fileHash);
    expect(said(await deliverable(r, first.fileHash)))
      .toMatch(/^not-rendered: a file cited is not the latest/);
    expect((await deliverable(r, second.fileHash)).ok).toBe(true);
  });
  it("does not take a draft for a final", async () => {
    const r = await rig();
    const { host } = await maker(r);
    await host.call("media_render", { ...scene(), mode: "draft",
      times: undefined });
    expect(said(await deliverable(r, "c".repeat(64))))
      .toMatch(/^not-rendered: no final render/);
  });
  it("refuses a final whose analysis is missing", async () => {
    const r = await rig({ media: { noAnalysis: true } });
    const o = await finalOf(r);
    expect(said(await deliverable(r, o.fileHash)))
      .toMatch(/^not-rendered: the final has no analysis/);
  });
  it("refuses a final whose viewer report is missing", async () => {
    const r = await rig({ viewer: { off: true } });
    const o = await finalOf(r);
    expect(said(await deliverable(r, o.fileHash)))
      .toMatch(/^not-rendered: the final has no viewer report/);
  });
  it("accepts a final the viewer could not hear all of, as reported",
    async () => {
      const r = await rig({ viewer: { deaf: true } });
      const o = await finalOf(r);
      expect((await deliverable(r, o.fileHash)).ok).toBe(true);
    });
  it("refuses another piece's final", async () => {
    const r = await rig();
    const o = await finalOf(r);
    const s = submission("video-deliverable", 1, "draft", "demo-bakery",
      true);
    for (const f of (s.document.body as any).files) f.fileHash = o.fileHash;
    const { host } = await r.run("graphic-designer", "video-deliverable",
      "k9");
    expect(said(ask(await host.call("artifact_submit", s))))
      .toMatch(/^not-rendered: no final render/);
  });
  it("lets a design deliverable with no rendered file through, and holds"
    + " one that cites a hash to the same rule", async () => {
    const r = await rig();
    expect((await deliverable(r, undefined,
      "design-deliverable")).ok).toBe(true);
    const r2 = await rig();
    await finalOf(r2);
    expect(said(await deliverable(r2, "d".repeat(64),
      "design-deliverable"))).toMatch(/^not-rendered: a file cited/);
    const r3 = await rig();
    const o = await finalOf(r3);
    expect((await deliverable(r3, o.fileHash,
      "design-deliverable")).ok).toBe(true);
  });
});
