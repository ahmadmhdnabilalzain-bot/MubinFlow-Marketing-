// Live proof of the second call only (va-dub-relip). The dub half needs
// an ElevenLabs key this session does not have, so the audio sent is the
// film's own extracted track: it proves the plan, the upload and the
// Muse video-to-video call, NOT a dub. Run:
// node --import tsx lab/cap-map/video-a/va-dub-relip/relip-proof.mts
import fs from "node:fs";
import { planRelip } from "../../../../packages/media-gen/src/dub-relip";
import { runFalOp } from "../../../../packages/media-gen/src/index";

const dir = "lab/cap-map/video-a/va-dub-relip";
const http = async (r: any) => {
  const res = await fetch(r.url, { method: r.method, headers: r.headers,
    body: r.bytes ?? r.body } as any);
  const h: Record<string, string> = {};
  res.headers.forEach((v, k) => { h[k.toLowerCase()] = v; });
  return { status: res.status, headers: h,
    body: new Uint8Array(await res.arrayBuffer()) };
};
const ctx: any = { planId: "cap-map-va-dub-relip-1", client: "cap-map",
  key: "proxy-injected", http, timeoutMs: 600000, filmDelivery: "uri",
  sleep: (ms: number) => new Promise((r) => setTimeout(r, ms)),
  ceilings: {}, references: [],
  checklist: ["docs/standards/ui-bans.md", "docs/standards/ui-bans-2.md",
    "docs/standards/ui-bans-3.md"] };
const film = fs.readFileSync("lab/cap-map/video-a/shot1-speaks.mp4");
const audio = fs.readFileSync(`${dir}/film-own-track.flac`);
const plan: any = planRelip({ film, seconds: 4.04, dub: audio,
  check: { notes: [], sections: ["look"] } });
const log: any = { plan: plan.ok === false ? plan
  : { endpoint: plan.endpoint, usdMillionths: plan.cost,
    fields: plan.uploads.map((u: any) => u.field) } };
if (plan.ok !== false && plan.cost <= 5_000_000) {
  const r: any = await runFalOp(ctx, plan);
  if (r.ok) { fs.writeFileSync(`${dir}/relip-second-call.mp4`, r.files[0]);
    log.run = { id: r.id, usdMillionths: r.cost, bytes: r.files[0].length };
  } else log.run = { refused: r.message ?? r.code };
}
fs.writeFileSync(`${dir}/relip-proof.log.json`, JSON.stringify(log, null, 1));
console.log(JSON.stringify(log));
