// No money cap stops the media port unless a caller sets one (LEDGER
// 4ys).
import { expect, it } from "vitest";
import { mediaTexturePort } from "../src/textures/media-port";

it("has no ceiling unless a caller sets one", async () => {
  const port = mediaTexturePort({
    estimate: async () => ({ ok: true, estimate: 9_000_000 }),
    generate: async () => ({ ok: true, result: "f", actualCost: 39_000 }),
  }, { client: "c", piece: "p", component: "k",
    writeSheet: async () => "s", readFile: async () => new Uint8Array(1) });
  const got = await port({ prompt: "x", width: 32, height: 32 });
  expect(got.costMicros).toBe(39_000);
});
