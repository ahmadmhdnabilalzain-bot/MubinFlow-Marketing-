// LEDGER 4pd: reference media from local bytes. A picture, a sound or
// a film goes into the body as a data address (proved to be accepted,
// lab/w-gen-models/upload-proof.md); each upload is listed on the job
// record by label, type, size and hash. No call is made to fal.
import { beforeAll, describe, expect, it } from "vitest";
import {
  applyUploads, makeUpload, planFalEndpoint, planFalOp, sniff, UPLOAD_CAPS,
  uploadRecords,
} from "../src";
import { CLIENT, falQueue, request, rig, sheet } from "./kit";
import { injectGate, openGate } from "../../../tools/lib/pre-make.mjs";

// these fakes make with the gate open; its rules: make-gate.test.ts
beforeAll(() => injectGate(openGate()));

const CK = { check: { notes: [], sections: [] } };
const bytes = (...h: (number | string)[]) => Uint8Array.from(
  h.flatMap((x) => typeof x === "string" ? [...x].map((c) => c.charCodeAt(0))
    : [x]));
const PNG = bytes(0x89, "PNG", 13, 10, 26, 10, 0, 0, 0, 13);
const JPG = bytes(0xff, 0xd8, 0xff, 0xe0, 0, 0);
const WAV = bytes("RIFF", 0, 0, 0, 0, "WAVE");
const MP3 = bytes("ID3", 3, 0, 0, 0, 0, 0, 0);
const MP4 = bytes(0, 0, 0, 32, "ftypisom");
const MOV = bytes(0, 0, 0, 20, "ftypqt  ");
const PDF = bytes("%PDF-1.7");

describe("what a file is, from its first bytes", () => {
  it("knows pictures, sounds, films and pdf", () => {
    expect(sniff(PNG)).toEqual({ mime: "image/png", kind: "image" });
    expect(sniff(JPG)?.mime).toBe("image/jpeg");
    expect(sniff(WAV)).toEqual({ mime: "audio/wav", kind: "audio" });
    expect(sniff(MP3)?.mime).toBe("audio/mpeg");
    expect(sniff(MP4)).toEqual({ mime: "video/mp4", kind: "video" });
    expect(sniff(MOV)?.mime).toBe("video/quicktime");
    expect(sniff(PDF)).toEqual({ mime: "application/pdf", kind: "pdf" });
    expect(sniff(bytes(1, 2, 3, 4))).toBeUndefined();
  });
});

describe("an upload", () => {
  it("is a data address with a record of label, type, size and hash", () => {
    const u: any = makeUpload("image_url", "reference-1", PNG);
    expect(u.uri).toMatch(/^data:image\/png;base64,/);
    expect(u).toMatchObject({ field: "image_url", label: "reference-1",
      kind: "image", mime: "image/png", bytes: PNG.length });
    expect(u.sha256).toMatch(/^[0-9a-f]{64}$/);
    const rec: any = uploadRecords([u])[0];
    expect(rec.uri).toBeUndefined();
    expect(JSON.stringify(rec)).not.toContain("base64");
  });
  it("refuses a file that is not the kind its field takes", () => {
    const a: any = makeUpload("reference_audio_urls", "x", PNG);
    expect(a.message).toContain("takes a audio");
    const v: any = makeUpload("video_url", "x", WAV);
    expect(v.ok).toBe(false);
    const m: any = makeUpload("mask_url", "x", JPG);
    expect(m.message).toContain("png");
    const n: any = makeUpload("image_url", "x", bytes(1, 2, 3, 4));
    expect(n.message).toContain("none of the types");
  });
  it("refuses a file over its cap", () => {
    const big = new Uint8Array(UPLOAD_CAPS.image + 1);
    big.set(PNG);
    const r: any = makeUpload("image_url", "big", big);
    expect(r.ok).toBe(false);
    expect(r.message).toContain("at most");
  });
});

describe("uploads in a typed operation", () => {
  const pic: any = makeUpload("reference_image_urls", "reference-1", PNG);
  const snd: any = makeUpload("reference_audio_urls", "reference-2", MP3);
  const flm: any = makeUpload("reference_video_urls", "reference-3", MP4);
  it("go into list fields and single fields, and are on the plan", () => {
    const op: any = planFalOp("happy_wan", "reference-to-video",
      { prompt: "@Image1 walks" }, { ...CK, uploads: [pic, snd, flm,
        { ...pic, label: "reference-4" }] });
    expect(op.ok).not.toBe(false);
    expect(op.body.reference_image_urls).toHaveLength(2);
    expect(op.body.reference_audio_urls[0]).toMatch(/^data:audio\/mpeg/);
    expect(op.body.reference_video_urls[0]).toMatch(/^data:video\/mp4/);
    expect(op.uploads.map((u: any) => u.label))
      .toEqual(["reference-1", "reference-2", "reference-3", "reference-4"]);
  });
  it("a source film goes in by upload on an edit and an extend", () => {
    const src: any = makeUpload("video_url", "source", MP4);
    for (const fn of ["edit-video", "extend-video"]) {
      const op: any = planFalOp("happy_wan", fn, { prompt: "and on" },
        { ...CK, uploads: [src], facts: { inputSeconds: 5 } });
      expect(op.body.video_url).toMatch(/^data:video\/mp4/);
      expect(op.uploads[0].kind).toBe("video");
    }
    const m: any = planFalEndpoint("meta/muse-video-2/continue-video",
      { prompt: "then", video_url: "" }, { ...CK, uploads: [{
        ...src, field: "video_url" }], facts: { inputSeconds: 5 } });
    expect(m.endpoint).toBe("meta/muse-video-2/continue-video");
  });
  it("refuses a field the endpoint lacks, two files for one field, and "
    + "more files than the endpoint takes", () => {
    const a: any = applyUploads("meta/muse-video-2/text-to-video", {},
      [pic]);
    expect(a.message).toContain("no field");
    const one: any = makeUpload("image_url", "a", PNG);
    const b: any = applyUploads("meta/muse-video-2/image-to-video", {},
      [one, { ...one, label: "b" }]);
    expect(b.message).toContain("one file");
    const six = Array.from({ length: 6 }, () => snd);
    const c: any = planFalOp("muse_video_2_0", "reference-to-video",
      { prompt: "x" }, { ...CK, uploads: six });
    expect(c.ok).toBe(false);
    expect(c.message).toContain("at most 5");
  });
});

describe("references of a sheet: pictures, sounds and films", () => {
  const send = async (model: string, files: [string, Uint8Array][]) => {
    const s = falQueue("video");
    const r = await rig({ http: s.http, mayLeave: async () => true });
    const refs = [];
    for (const [ext, data] of files) {
      const f: any = await r.files.put(CLIENT, { purpose: "logo",
        bytes: data, extension: ext });
      refs.push({ file: f.ref });
    }
    const ref = await sheet(r, { kind: "video", prompt: "a baker",
      references: refs });
    const g: any = await r.media.generate(CLIENT, request("video", {
      requestSheet: ref, provider: "fal", model }));
    return { g, s, body: s.seen[0] ? JSON.parse(s.seen[0].body ?? "{}")
      : null };
  };
  it("muse takes pictures and sounds as references; no film", async () => {
    const a = await send("muse_video_2_0", [["png", PNG], ["mp3", MP3]]);
    expect(a.g.ok).toBe(true);
    expect(a.body.reference_image_urls).toHaveLength(1);
    expect(a.body.reference_audio_urls[0]).toMatch(/^data:audio\/mpeg/);
    const b = await send("muse_video_2_0", [["mp4", MP4]]);
    expect(b.g.message).toContain("no reference film");
    expect(b.s.seen).toHaveLength(0);
  });
  it("happy wan takes pictures, sounds and films", async () => {
    const a = await send("happy_wan", [["png", PNG], ["wav", WAV],
      ["mov", MOV]]);
    expect(a.g.ok).toBe(true);
    expect(a.body.reference_video_urls[0]).toMatch(/^data:video\/quicktime/);
    expect(a.body.reference_audio_urls[0]).toMatch(/^data:audio\/wav/);
  });
  it("lists every upload on the made record, by label and hash, with no "
    + "name or address", async () => {
    const s = falQueue("video");
    const r = await rig({ http: s.http, mayLeave: async () => true });
    const f: any = await r.files.put(CLIENT, { purpose: "logo",
      bytes: PNG, extension: "png" });
    const ref = await sheet(r, { kind: "video", prompt: "a baker",
      references: [{ file: f.ref }, { file: f.ref }] });
    const g: any = await r.media.generate(CLIENT, request("video", {
      requestSheet: ref, provider: "fal", model: "happy_wan" }));
    expect(g.ok).toBe(true);
    const rec: any = await r.files.read(CLIENT, g.provenance);
    const j = JSON.parse(new TextDecoder().decode(rec.bytes));
    expect(j.uploads).toHaveLength(2);
    expect(j.uploads[0]).toMatchObject({ label: "reference-1",
      kind: "image", field: "reference_image_urls" });
    expect(JSON.stringify(j)).not.toContain("base64");
    expect(JSON.stringify(j)).not.toContain(f.ref);
  });
});
