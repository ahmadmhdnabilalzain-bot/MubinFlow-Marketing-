// LEDGER 4tz (W-DOOR item 6): a render carries the id of the pool-
// carrying plan call that produced its prompt; with none it is refused
// before anything is sent.
import { describe, expect, it } from "vitest";
import { planFalOp, runFalOp } from "../src";
import { CLIENT, falQueue, scripted, request, rig, sheet, audio, MP3 }
  from "./kit";

const CK = { check: async () => null } as any;
const ctx = (http: any, over: object = {}) => ({ client: CLIENT,
  key: "id:secret", http, timeoutMs: 60_000, filmDelivery: "inline",
  sleep: async () => {}, ceilings: {}, references: [], ...over }) as any;

describe("a render names its plan call", () => {
  it("runFalOp with no plan id sends nothing", async () => {
    const s = falQueue("image");
    const op: any = planFalOp("nano_banana_3", "generate",
      { prompt: "a loaf" }, CK);
    const out: any = await runFalOp(ctx(s.http), op);
    expect(out.ok).toBe(false);
    expect(out.message).toMatch(/plan call/);
    expect(s.seen).toHaveLength(0);
  });

  it("the fal adapter with no plan id sends nothing", async () => {
    const s = falQueue("image");
    const r = await rig({ http: s.http });
    const sh = await sheet(r, { kind: "image", prompt: "a loaf" });
    const q: any = { ...request("image", { requestSheet: sh as any }),
      planId: undefined };
    const g: any = await r.media.generate(CLIENT, q);
    expect(g.ok).toBe(false);
    expect(g.message).toMatch(/plan call/);
    expect(s.seen).toHaveLength(0);
  });

  it("the eleven adapter with no plan id sends nothing", async () => {
    const s = scripted(() => audio(MP3));
    const r = await rig({ http: s.http });
    const sh = await sheet(r, { kind: "voice", prompt: "hello",
      voice: { id: "standinVoice01", language: "en" } });
    const q: any = { ...request("voice", { requestSheet: sh as any }),
      planId: undefined };
    const g: any = await r.media.generate(CLIENT, q);
    expect(g.ok).toBe(false);
    expect(g.message).toMatch(/plan call/);
    expect(s.seen).toHaveLength(0);
  });
});
