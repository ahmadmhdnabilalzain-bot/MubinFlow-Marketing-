// A refusal thrown before anything is sent stays a refusal through each
// adapter family: no "no answer came", and it is not one of the two asks.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { injectGate, openGate } from "../../../tools/lib/pre-make.mjs";
import { UsageRefusal, withUsage } from "../../../tools/lib/usage.mjs";
import { matteRunpod, planFalOp, runFalOp } from "../src";
import { elevenSend } from "../src/eleven-call";
import { postAudio } from "../src/eleven-common";
import { createInteraction } from "../src/google-common";
import { filmSite } from "../src/runpod-studio-film";
import { geminiTranscribe } from "../src/stt-gemini";
import { scribeTranscribe } from "../src/stt-scribe";
import { CLIENT } from "./kit";

beforeAll(() => injectGate(openGate()));
const audio: any = { bytes: new Uint8Array([1]), mime: "audio/mpeg",
  name: "a.mp3" };
const ctx = (http: any, jobs: string): any => ({ client: CLIENT, key: "k",
  http, jobs, timeoutMs: 100, sleep: async () => {}, planId: "p", work: "piece",
  ceilings: {}, references: [], filmDelivery: "inline" });
const film = (jobs: string) => path.join(jobs, "in.mov");

type Send = (http: any, jobs: string) => Promise<any>;
const DOORS: Record<string, Send> = {
  "fal queue": (h, j) => runFalOp(ctx(h, j), planFalOp("nano_banana_3",
    "generate", { prompt: "a loaf" },
    { check: { notes: [], sections: [] } }) as any),
  "elevenlabs send": (h, j) => elevenSend(ctx(h, j),
    { method: "POST", path: "/v1/music", json: { prompt: "a tune" } }),
  "elevenlabs audio": (h, j) => postAudio(ctx(h, j), "/v1/music",
    { prompt: "a tune" }),
  "google": (h, j) => createInteraction(ctx(h, j), { input: "a loaf" }),
  "scribe": (h, j) => scribeTranscribe(ctx(h, j), audio),
  "gemini speech": (h, j) => geminiTranscribe(ctx(h, j), audio),
  "runpod film": (h, j) => filmSite({ url: "https://example.com/",
    width: 1440, height: 900, seconds: 10, frames: 4 },
  { endpointId: "e", key: "key-0001", http: h, jobs: j,
    sleep: async () => {} }),
  "runpod cut-out": (h, j) => matteRunpod({ key: "key-0001",
    endpointId: "e", http: h, jobs: j, secondsPerFrame: 1,
    sleep: async () => {}, write: async () => {}, transfer: {
      share: async () => "https://s/in", discard: async () => {},
      fetch: async () => new Uint8Array([1]),
      slot: async () => ({ put: "https://s/p", get: "https://s/g" }) } },
  { mode: "film", src: film(j), outDir: j, frames: 10 }),
};

describe.each(Object.entries(DOORS))("%s", (_name, send) => {
  it("keeps the refusal and counts no ask", async () => {
    const jobs = fs.mkdtempSync(path.join(os.tmpdir(), "refused-"));
    fs.writeFileSync(film(jobs), "film");
    let posts = 0;
    const http = async (r: { method: string }) => {
      if (r.method === "POST") posts += 1;
      throw new UsageRefusal("the order's cap is reached");
    };
    for (let i = 0; i < 3; i++) {
      const out = await withUsage({ job: "INT-asks" }, () =>
        send(http, jobs));
      expect(out.message).toContain("nothing was sent");
      expect(out.chargeUnknown).toBeFalsy();
    }
    expect(posts).toBe(3);
  });
});
