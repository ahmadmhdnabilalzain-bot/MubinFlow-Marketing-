// Live scenario (LEDGER 4kg): the real gate and the real route, three
// refusals, each before any provider call. The provider's HTTP is a
// recorder: any call that reached it would be listed.
import { createFirstShot } from "../../../packages/media-gen/src";
import {
  CLIENT, imageAnswer, request, rig, scripted, sheet,
} from "../../../packages/media-gen/tests/kit";

const ALL = ["brief", "colours", "words", "sizes", "rights"] as const;
const spec = (provider: string) => ({ piece: "p1", asset: "still-one",
  agent: "generation-specialist", service: "logo", kind: "picture",
  provider, model: "gemini-nano-banana-2.1",
  prompt: "A loaf on a wooden table, warm side light", size: "1080x1080",
  references: [], confirmed: [...ALL] });
const cleared = { providers: { google: { cleared: true } } } as never;
const cases: [string, ReturnType<typeof createFirstShot>, string][] = [
  ["gate closed (real org/gate.json)", createFirstShot({
    brief: () => "brief-1", clearance: cleared }), "google"],
  ["provider not cleared (elevenlabs)", createFirstShot({
    gateOpen: () => true, brief: () => "brief-1" }), "elevenlabs"],
  ["no client brief id", createFirstShot({ gateOpen: () => true,
    clearance: cleared }), "google"],
];
for (const [name, gate, provider] of cases) {
  const s = scripted(() => imageAnswer());
  const r = await rig({ firstShot: gate, http: s.http,
    mayLeave: async () => true });
  const adm: any = await gate.admit(CLIENT, spec(provider) as never);
  const ref = await sheet(r, { kind: "image", prompt: "A loaf" });
  const out: any = await r.media.generate(CLIENT, request("image", {
    requestSheet: ref, piece: "p1", stepId: "still-one" } as never));
  console.log(JSON.stringify({ case: name, admitted: adm.ok,
    why: adm.message ?? null, generateOk: out.ok,
    generateWhy: out.message ?? null, providerCalls: s.seen.length,
    ticketsOpen: gate.open() }, null, 1));
}
