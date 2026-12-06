import { describe, expect, it } from "vitest";
import { said, storeDoc, submission } from "./m2a-kit";
import { ask, maker, scene, t9Rig, type T9Options, type T9Rig }
  from "./t9-kit";

const final = { mode: "final", times: undefined };
const HASH = "a1".repeat(32);

async function render(r: T9Rig) {
  const { host } = await maker(r);
  const a = ask(await host.call("media_render", { ...scene(), ...final }));
  expect(a.ok).toBe(true);
  return a.output.fileHash as string;
}

/** The creative director's review decision of the piece, with the
 * viewer and the platform read as given. */
async function decide(r: T9Rig, viewer: unknown, rows = true,
  read: Record<string, unknown> = {}) {
  const s = submission("review-decision", 1, "draft");
  const a = (s.document.body as any).attentionReview;
  a.viewer = viewer;
  if (!rows) a.onViewer = [];
  a.platformExpertRead = { ...a.platformExpertRead, ...read };
  const { host } = await r.run("creative-director", "review-decision");
  return said(ask(await host.call("artifact_submit", s)));
}

const rig = (o: T9Options = {}) => t9Rig(o);

describe("a review decision names the final's viewer report", () => {
  it("accepts the hash of the latest final", async () => {
    const r = await rig();
    const h = await render(r);
    expect(await decide(r, { report: h })).not.toMatch(/^[a-z-]+: /);
  });
  it("refuses none when a final exists", async () => {
    const r = await rig();
    await render(r);
    expect(await decide(r, { none: "no file" }, false))
      .toMatch(/^not-rendered: a final of this piece exists/);
  });
  it("refuses a hash that is not the latest final's", async () => {
    const r = await rig();
    await render(r);
    expect(await decide(r, { report: HASH }))
      .toMatch(/^not-rendered: the report named is not that of the latest/);
  });
  it("refuses the earlier final once a newer one is made", async () => {
    const r = await rig();
    const first = await render(r);
    await render(r);
    expect(await decide(r, { report: first }))
      .toMatch(/^not-rendered: the report named is not that of the latest/);
  });
  it("refuses when the stored analysis holds no viewer report",
    async () => {
      const r = await rig({ viewer: { off: true } });
      const h = await render(r);
      expect(await decide(r, { report: h }))
        .toMatch(/^not-rendered: the analysis .* holds no viewer report/);
    });
  it("refuses a report when the piece has no final", async () => {
    const r = await rig();
    expect(await decide(r, { report: HASH }))
      .toMatch(/^not-rendered: the piece has no final render/);
  });
  it("accepts none with its reason when no final exists", async () => {
    const r = await rig();
    expect(await decide(r, { none: "a layout, not yet rendered" }, false))
      .not.toMatch(/^[a-z-]+: /);
  });
});

describe("the platform expert read", () => {
  const social = (r: T9Rig) => storeDoc(r, "content-calendar", 1,
    "in-review", { author: "social-media-manager" });
  const own = { by: "creative-director", ownRead: true };
  const calendar = async (r: T9Rig, read: Record<string, unknown>) => {
    const s = submission("review-decision", 1, "draft");
    (s.document.envelope as any).builtFrom = [
      { artifact: "content-calendar", version: 1 }];
    const a = (s.document.body as any).attentionReview;
    a.viewer = { none: "a calendar has no file" };
    a.onViewer = [];
    a.platformExpertRead = { ...a.platformExpertRead, ...read };
    const { host } = await r.run("creative-director", "review-decision");
    return said(ask(await host.call("artifact_submit", s)));
  };
  it("is the creative director's own read when the social media "
    + "manager made the document", async () => {
    const r = await rig();
    await social(r);
    expect(await calendar(r, {}))
      .toMatch(/^bad-input: the social media manager made this document/);
    expect(await calendar(r, own)).not.toMatch(/^[a-z-]+: /);
  });
  it("is the social media manager's otherwise", async () => {
    const r = await rig();
    expect(await decide(r, { none: "not rendered" }, false, own))
      .toMatch(/^bad-input: the platform expert read is the social media/);
  });
});
