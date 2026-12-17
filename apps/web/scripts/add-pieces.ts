// Adds to a demo run folder what the client's side shows: two posts
// with pictures, each asked of the client, and a day's records of a
// made-up kind. Usage: tsx scripts/add-pieces.ts <folder>
import { existsSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { deflateSync } from "node:zlib";
import { marketingPayloadHash } from "@payroll/contract";
import { openPilot } from "@payroll/marketing-pilot";
import { marketingFixture } from "@payroll/marketing/marketing";
import { CLIENT, ROOT, scripted } from
  "../../../packages/pilot/tests/kit";
import { payPeriodOf } from "./pay-demo-period";

const crc = (b: Buffer) => {
  let c = ~0;
  for (const x of b) {
    c ^= x;
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
};
const chunk = (t: string, d: Buffer) => {
  const n = Buffer.alloc(4); n.writeUInt32BE(d.length);
  const body = Buffer.concat([Buffer.from(t), d]);
  const s = Buffer.alloc(4); s.writeUInt32BE(crc(body));
  return Buffer.concat([n, body, s]);
};

/** A plain coloured picture, as PNG bytes. */
export function png(w: number, h: number, rgb: [number, number, number]) {
  const row = Buffer.concat([Buffer.from([0]),
    Buffer.from(Array.from({ length: w }, () => rgb).flat())]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr), chunk("IDAT", deflateSync(
      Buffer.concat(Array.from({ length: h }, () => row)))),
    chunk("IEND", Buffer.alloc(0))]);
}

const DUE = (n: number) => `2026-12-0${7 + n}T06:00:00Z`;
const id = (n: number) =>
  `00000000-0000-4000-8000-${(0xb00000 + n).toString(16).padStart(12, "0")}`;

const ART = new URL("../../../lab/w-app-visual-2/art/", import.meta.url);

/** Our own sample picture n (tools/app-art.mjs), or a plain colour
 * when it has not been made. */
export function picture(n: number, fallback: [number, number, number]) {
  const f = new URL(`0${n}.jpg`, ART);
  return existsSync(f) ? { extension: "jpg", bytes: readFileSync(f) }
    : { extension: "png", bytes: png(160, 200, fallback) };
}

async function main(folder: string) {
  const o = await openPilot({ folder, root: ROOT, session: scripted(),
    parallel: 4 });
  if (!o.ok) throw new Error(o.message);
  const { store, files } = o.pilot.ports;
  const pics = [picture(1, [226, 174, 110]), picture(3, [120, 160, 140]),
    picture(4, [200, 120, 120])];
  const refs: string[] = [];
  for (const pic of pics) {
    const f = await files.put(CLIENT, { purpose: "media", ...pic });
    if (!f.ok) throw new Error(f.message);
    refs.push(f.ref);
  }
  const posts = [
    { n: 1, kind: "carousel", media: refs, words:
      "Fresh from the oven at seven. Come early, they go fast." },
    { n: 2, kind: "image", media: [refs[0]!], words:
      "مخبزنا يفتح أبوابه كل صباح. تفضلوا بزيارتنا." }];
  for (const p of posts) {
    const post = { ...marketingFixture("post"), id: id(p.n),
      client: CLIENT, platform: "instagram", kind: p.kind,
      media: p.media, words: p.words, state: "ready" };
    const w = await store.create(CLIENT, "post", post as never);
    if (!w.ok) throw new Error(w.message);
    const a = { ...marketingFixture("action"), id: id(100 + p.n),
      client: CLIENT, classId: "publish-post-made-after-calendar-release",
      agent: "social-media-manager", platform: "instagram",
      payload: { type: "post", ref: id(p.n),
        hash: marketingPayloadHash("post", { n: p.n }) },
      carriesArabic: false, dueAt: DUE(p.n),
      idempotencyKey: `key-piece-${p.n}-demo`,
      allowedBy: { by: "awaiting", person: "client" } };
    const x = await store.create(CLIENT, "action", a as never);
    if (!x.ok) throw new Error(x.message);
  }
  await payPeriodOf(store as never, DUE(1));
  await o.pilot.close();
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main(process.argv[2] ?? "").catch((e) => {
    console.error(e); process.exit(1); });
}
