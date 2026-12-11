// The live proof for Higgsfield: one picture on each of two models, and
// one film of five seconds from the first picture (a still approved
// first). It spends money from the account whose key is in the
// environment, so it runs only when MARKETING_HIGGSFIELD_LIVE=1, with
// HIGGSFIELD_KEY (<key id>:<secret>) and HIGGSFIELD_LIVE_OUT, a folder
// outside the repository. HIGGSFIELD_FROM_MULTIPLE (default 6) is the
// multiple of a "from" rate that an estimate may be.
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { marketingMemoryHost } from "../../marketing/src/marketing";
import {
  marketingMintCapabilities,
} from "../../marketing/src/marketing/ports/capability";
import { createGeneratingMedia } from "../src";
import { outsideRepo } from "../src/hf-bench";
import { CLIENT, openGate, request, sheet } from "./kit";

const live = process.env.MARKETING_HIGGSFIELD_LIVE === "1";
const out = process.env.HIGGSFIELD_LIVE_OUT ?? "";
const REPO = resolve(import.meta.dirname, "../../..");

async function wired() {
  const host = marketingMemoryHost();
  const cap: any = marketingMintCapabilities({}, ["media-higgsfield"]);
  const s: any = await host.ports.secrets.seal("operator", { purpose:
    "media-higgsfield", value: process.env.HIGGSFIELD_KEY ?? "" });
  const media = createGeneratingMedia({ firstShot: openGate(),
    inner: host.ports.media,
    files: host.ports.files, clock: host.ports.clock,
    mayLeave: async () => true, keys: { secrets: host.ports.secrets,
      cap: cap.capabilities.adapter, holder: "operator",
      slots: { higgsfield: { name: "media-higgsfield-key", ref: s.ref } } },
    ceilings: { higgsfieldFromMultiple: Number(
      process.env.HIGGSFIELD_FROM_MULTIPLE ?? "6") } });
  return { media, files: host.ports.files, host };
}

describe.skipIf(!live)("live: Higgsfield", () => {
  it("two pictures, then a film from the first", async () => {
    expect(out && outsideRepo(REPO, out), "HIGGSFIELD_LIVE_OUT").toBe(true);
    await mkdir(out, { recursive: true });
    const r = await wired();
    const costs: string[] = [];
    const keep = async (name: string, ref: string, cost: number) => {
      const got: any = await r.files.read(CLIENT, ref);
      await writeFile(resolve(out, name), got.bytes);
      costs.push(`${name}: USD ${(cost / 1e6).toFixed(4)}`);
    };
    const pics = ["ideogram/v4.0", "marketing-studio/image/sunburst"];
    const made: string[] = [];
    for (const [i, model] of pics.entries()) {
      const ref = await sheet(r as any, { kind: "image", purpose: "draft",
        prompt: "a plain white cup on a wooden table, soft daylight" });
      const g: any = await r.media.generate(CLIENT, request("image", {
        requestSheet: ref, provider: "higgsfield", model,
        asked: { width: 720, height: 1280, format: "png" } }));
      expect(g, model).toMatchObject({ ok: true });
      await keep(`picture-${i + 1}.png`, g.result, g.actualCost);
      made.push(g.result);
    }
    const film = await sheet(r as any, { kind: "video",
      prompt: "steam rises from the cup, the camera does not move",
      references: [{ file: made[0], role: "first-frame" }] });
    const g: any = await r.media.generate(CLIENT, request("video", {
      requestSheet: film, provider: "higgsfield",
      model: "bytedance/seedance-2.5/image-to-video",
      asked: { width: 720, height: 1280, lengthSeconds: 5,
        format: "mp4" } }));
    expect(g).toMatchObject({ ok: true });
    await keep("film.mp4", g.result, g.actualCost);
    console.log(costs.join("\n"));
  }, 1_800_000);
});
