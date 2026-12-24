// No generated person in Emirati national dress, and no generated voice
// in Emirati dialect (ruling of 24 December). Providers are scripted.
import { describe, expect, it } from "vitest";
import { planFalOp } from "../src/fal-run";
import { planFalSpeech } from "../src/fal-speech";
import { falQueue, request, rig, sheet, CLIENT } from "./kit";

const CK = { check: { notes: [], sections: [] } };
const op = (model: string, fn: string, prompt: string) =>
  planFalOp(model, fn, { prompt }, CK) as
    { ok?: boolean; message?: string };
const no = (word: string) => ({ ok: false,
  message: expect.stringContaining(word) });

describe("Emirati national dress and dialect", () => {
  it("refuses a picture and a film that dress a person", () => {
    expect(op("nano_banana_3", "generate", "A man in a kandura"))
      .toMatchObject(no("national dress"));
    expect(op("muse_video_2_0", "text-to-video",
      "A man in a ghutra walks in")).toMatchObject(no("national dress"));
  });

  it("refuses a film whose speaker talks Emirati", () => {
    expect(op("muse_video_2_0", "text-to-video",
      "A woman speaks to camera in Emirati Arabic"))
      .toMatchObject(no("Emirati"));
  });

  it("refuses a picture request sheet, with nothing sent", async () => {
    const q = falQueue("image");
    const r = await rig({ http: q.http });
    const ref = await sheet(r, { kind: "image",
      prompt: "A shopkeeper in a white kandura at the till" });
    const got: any = await r.media.generate(CLIENT,
      request("image", { requestSheet: ref }));
    expect(got).toMatchObject(no("national dress"));
    expect(q.seen).toHaveLength(0);
  });

  it("refuses an Emirati spoken line through fal", () => {
    expect(planFalSpeech({ text: "شلونك الحين", voice: "v-ar-0001",
      language: "ar" })).toMatchObject(no("Emirati"));
  });
});
