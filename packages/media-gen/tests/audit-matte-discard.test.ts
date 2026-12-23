// The client film a cut-out job shares is discarded when the job is
// finished; a result not collected is kept. RunPod is scripted.
import { describe, expect, it } from "vitest";
import { matteRunpod, type RunpodDeps } from "../src/matte-runpod";
import type { Http } from "../src/types";
import { json, MP4 } from "./kit";

const IN = "https://t.example.test/in";
const OUT = "https://t.example.test/get";
const job = { mode: "film" as const, frames: 10, src: "film.mp4",
  outDir: "out" };
const run = json(200, { id: "j1", status: "IN_QUEUE" });
const ended = (status: string) => json(200, { status,
  executionTime: 4000, output: { ok: status === "COMPLETED" } });

async function cut(submit: ReturnType<typeof json>, status: string,
  fetch = async () => MP4) {
  const gone: string[] = [];
  const http: Http = async (r) => r.url.endsWith("/run") ? submit
    : ended(status);
  const d: RunpodDeps = { http, key: "stand-in-key", endpointId: "e1",
    sleep: async () => {}, secondsPerFrame: 1, read: async () => MP4,
    write: async () => {},
    transfer: { share: async () => IN, fetch,
      slot: async () => ({ put: "https://t.example.test/put", get: OUT }),
      discard: async (u) => { gone.push(u); } } };
  await matteRunpod(d, job as never);
  return gone;
}

describe("what a cut-out job leaves behind", () => {
  it("discards the film and the collected result", async () => {
    expect(await cut(run, "COMPLETED")).toEqual([IN, OUT]);
  });
  it("discards both when the job failed", async () => {
    expect(await cut(run, "FAILED")).toEqual([IN, OUT]);
  });
  it("discards both when the job was refused", async () => {
    expect(await cut(json(400, {}), "COMPLETED")).toEqual([IN, OUT]);
  });
  it("keeps a result it could not collect", async () => {
    expect(await cut(run, "COMPLETED", async () => {
      throw new Error("gone");
    })).toEqual([IN]);
  });
  it("keeps both while the job may still run", async () => {
    expect(await cut(json(502, {}), "COMPLETED")).toEqual([]);
  });
});
