// Every paid dubbing call says how long the film is and how many
// languages it buys, so the usage log holds the whole cost.
import { describe, expect, it } from "vitest";
import { elevenTools } from "../src/route-eleven";
import { dubAudio } from "../src/dub-relip";
import type { CallContext, HttpRequest } from "../src/types";
import { audio, CLIENT, json, MP3, MP4, rig, scripted } from "./kit";

const provider = () => scripted(
  (q) => q.url.endsWith("/v1/dubbing/project")
    ? json(201, { project_id: "p1", status: "queued" }) : undefined,
  (q) => q.method === "POST" && q.url.endsWith("/language")
    ? json(200, { language_id: "l1", status: "queued" }) : undefined,
  (q) => q.url.endsWith("/language/l1") ? json(200, { language_id: "l1",
    status: "completed", outputs: { lossless_audio:
    "https://signed.example.test/dub.flac" } }) : undefined,
  (q) => q.url.endsWith("/dub.flac") ? audio(MP3) : undefined);
const paid = (seen: HttpRequest[]) => seen.filter((q) =>
  q.method === "POST").map((q) => q.meter);
const m = (languages: number) => ({ seconds: 150, languages,
  model: "dubbing_v2" });

describe("what a dub tells the usage log", () => {
  it("charges the project once and each further language", async () => {
    const s = provider();
    const r = await rig({ http: s.http, mayLeave: async () => true });
    const ref = (await r.files.put(CLIENT, { purpose: "media", bytes: MP4,
      extension: "mp4" }) as any).ref;
    const got: any = await elevenTools(r.opts).dub(CLIENT, { ref,
      seconds: 150, languages: ["ar", "en"], planId: "plan-call-1" });
    expect(got.ok).toBe(true);
    expect(paid(s.seen)).toEqual([m(1), m(0), m(1)]);
  });

  it("does the same for a dub made for a relip", async () => {
    const s = provider();
    const c = { client: CLIENT, key: "k", planId: "plan-call-1",
      http: s.http, timeoutMs: 1000, sleep: async () => {}, ceilings: {},
      filmDelivery: "inline", references: [] } as CallContext;
    const got: any = await dubAudio(c, { film: MP4, seconds: 150,
      language: "ar" });
    expect(got.ok).toBe(true);
    expect(paid(s.seen)).toEqual([m(1), m(0)]);
  });
});
