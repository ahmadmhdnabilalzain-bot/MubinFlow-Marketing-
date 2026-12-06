// The routing table: data, in order, with a reason and a source each.
import { describe, expect, it } from "vitest";
import { chooseHiggsfield, HF_ROUTES, hfModel } from "../src";
import { CLIENT, json, request, rig, scripted, sheet } from "./kit";

const NOW = "2026-12-20T00:00:00Z";
const ask = (kind: "image" | "video", o: object = {}) => request(kind,
  { requestSheet: "x", provider: "higgsfield", model: "auto", ...o });
const OK = { now: NOW, maxAgeDays: 45 };

describe("the table", () => {
  it("gives every row a reason, a source and an honest status", () => {
    for (const [job, t] of Object.entries(HF_ROUTES)) {
      expect(t.never !== undefined || t.rows.length > 0, job).toBe(true);
      for (const x of t.rows) {
        expect(x.why.length).toBeGreaterThan(10);
        expect(x.source.kind).not.toBe("own-test");
        expect(x.status).toBe("ranking, not yet our own test");
      }
    }
  });
  it("names only models the pages document, or says they are gone",
    () => {
      for (const t of Object.values(HF_ROUTES)) {
        for (const x of t.rows) {
          expect(hfModel(x.model) !== undefined
            || x.model.startsWith("not-served:"), x.model).toBe(true);
        }
      }
    });
});

describe("choosing", () => {
  it("skips a model the interface does not serve", () => {
    const c: any = chooseHiggsfield("product-alone", ask("image"), OK);
    expect(c.ok).toBe(true);
    expect(c.model).toBe("marketing-studio/image/sunburst");
  });
  it("takes the leader for a film from a still", () => {
    const c: any = chooseHiggsfield("film-from-still", ask("video"), OK);
    expect(c.model).toBe("bytedance/seedance-2.5/image-to-video");
  });
  it("skips a model with no price, and takes the next", () => {
    const c: any = chooseHiggsfield("film-from-words", ask("video"), OK);
    expect(c.model).toBe("alibaba/wan-3.0/text-to-video");
  });
  it("never asks a model for words on the picture", () => {
    const c: any = chooseHiggsfield("words-on-picture", ask("image"), OK);
    expect(c.ok).toBe(false);
    expect(c.message).toContain("template renderer");
  });
  it("finds nothing for speech to camera", () => {
    expect(chooseHiggsfield("speaking-to-camera", ask("video"), OK).ok)
      .toBe(false);
  });
  it("refuses when the price table is too old", () => {
    const c = chooseHiggsfield("film-from-still", ask("video"),
      { now: "2027-03-01T00:00:00Z", maxAgeDays: 45 });
    expect(c.ok).toBe(false);
  });
  it("takes a named model, and refuses one that is not served", () => {
    expect(chooseHiggsfield(undefined, ask("image"), { ...OK,
      named: "ideogram/v4.0" })).toMatchObject({ ok: true,
      model: "ideogram/v4.0" });
    expect(chooseHiggsfield(undefined, ask("image"), { ...OK,
      named: "gpt-image-2.6" }).ok).toBe(false);
  });
});

describe("through the Media form", () => {
  it("routes model 'auto' by the sheet's job and records the route",
    async () => {
      const s = scripted((q) => q.url.includes("/estimate/")
        ? json(200, { usd: "0.01" }) : undefined);
      const r = await rig({ http: s.http,
        ceilings: { higgsfieldFromMultiple: 3 } });
      const ref = await sheet(r, { kind: "image", prompt: "a jar",
        job: "product-alone" });
      const e: any = await r.media.estimate(CLIENT, request("image",
        { requestSheet: ref, provider: "higgsfield", model: "auto" }));
      expect(e).toMatchObject({ ok: true });
      const none = await sheet(r, { kind: "image", prompt: "a jar" });
      expect(await r.media.estimate(CLIENT, request("image", {
        requestSheet: none, provider: "higgsfield", model: "auto" })))
        .toMatchObject({ ok: false, code: "invalid-input" });
    });
});
