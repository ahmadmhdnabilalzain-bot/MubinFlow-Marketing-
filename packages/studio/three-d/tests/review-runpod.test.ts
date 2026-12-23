// A RunPod call that never answers ends with a time limit.
import { describe, expect, it } from "vitest";
import { runpodCall } from "../src/blender-runpod";

const never: typeof fetch = (_u, init) => new Promise((_res, rej) => {
  init?.signal?.addEventListener("abort", () => rej(init.signal!.reason));
});

describe("a call with no answer", () => {
  it("is given up", async () => {
    const d = { endpointId: "e", key: "k", fetch: never, requestMs: 50,
      guard: () => undefined };
    await expect(runpodCall(d, "GET", "https://api.runpod.ai/x"))
      .rejects.toThrow("no answer within");
  }, 5000);
});
