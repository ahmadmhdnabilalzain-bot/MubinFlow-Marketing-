// Live proof for va-animatic (fal spend about USD 0.4): the six shots
// of the video-a storyboard, one Nano Banana 3 still each through our
// planFalOp and runFalOp, then the animatic through our code.
// Run: NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt \
//   node --import tsx lab/cap-map/video-a/va-animatic/proof.mts
import fs from "node:fs";
import { planFalOp, runFalOp, storyboard }
  from "../../../../packages/media-gen/src/index";
import { animatic, mediaSeconds }
  from "../../../../packages/video-tools/src/index";

const SCRIPT = `Title: The Dates Stall
Outline: A Dubai market seller shows a visitor her family dates.
Character: Mariam (34): an Emirati stall owner, warm and quick
Character: Omar (40): a visitor from Abu Dhabi
INT. SOUQ STALL - DAY
Cast: Mariam, Omar
> Mariam arranges a tray of Khalas dates on the counter.
Omar: (curious) Which are the sweetest?
Mariam: (smiling) These. My family has grown them for years.
EXT. MARINA PROMENADE - DUSK
△ Omar walks along the water holding a small box of dates.
`;
const sb = storyboard(SCRIPT, { supply: {} });
if (!sb.ok) throw new Error(sb.message);
const http = async (r: any) => {
  const res = await fetch(r.url, { method: r.method, headers: r.headers,
    body: r.bytes ?? r.body } as any);
  const h: Record<string, string> = {};
  res.headers.forEach((v, k) => { h[k.toLowerCase()] = v; });
  return { status: res.status, headers: h,
    body: new Uint8Array(await res.arrayBuffer()) };
};
const ctx: any = { planId: "cap-map-va-animatic-1", client: "cap-map",
  key: "proxy-injected", http, timeoutMs: 600000, filmDelivery: "uri",
  sleep: (ms: number) => new Promise((r) => setTimeout(r, ms)),
  ceilings: {}, references: [],
  checklist: ["docs/standards/ui-bans.md", "docs/standards/ui-bans-2.md",
    "docs/standards/ui-bans-3.md"] };
const dir = "lab/cap-map/video-a/va-animatic";
const log: any[] = [];
const shots: { id: string; seconds: number; frame: string }[] = [];
for (const s of sb.board.shots as any[]) {
  const prompt = `Storyboard frame, ${s.size} shot, ${s.angle}: `
    + `${s.action} Dubai, photorealistic, cinematic light, 16:9.`;
  const op: any = planFalOp("nano_banana_3", "generate", { prompt,
    aspect_ratio: "16:9", resolution: "1K", num_images: 1 },
  { check: { notes: [], sections: ["look"] }, facts: {} as never });
  if (op.ok === false) { log.push({ id: s.id, refused: op.message });
    continue; }
  const r: any = await runFalOp(ctx, op);
  if (!r.ok) { log.push({ id: s.id, refused: r.message ?? r.code });
    continue; }
  const frame = `${dir}/${s.id}.png`;
  fs.writeFileSync(frame, r.files[0]);
  log.push({ id: s.id, prompt, endpoint: op.endpoint,
    usdMillionths: op.cost, bytes: r.files[0].length, fal: r.id });
  shots.push({ id: s.id, seconds: s.seconds, frame });
}
fs.writeFileSync(`${dir}/spend.json`, JSON.stringify(log, null, 1));
const r = animatic(shots, `${dir}/animatic.mp4`);
const facts = { ...r, probedSeconds: mediaSeconds(r.path),
  shotSeconds: shots.reduce((a, s) => a + s.seconds, 0) };
fs.writeFileSync(`${dir}/animatic.out.json`, JSON.stringify(facts, null, 1));
console.log(JSON.stringify({ log, facts }, null, 1));
