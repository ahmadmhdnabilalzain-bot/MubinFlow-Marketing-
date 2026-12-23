// Free proof for 4wj: a 600 MB clip made with ffmpeg in a temp folder
// (never committed) goes through the local-disk store and one real
// order step that reads it (the studio's analysis: ffprobe, frames,
// the shot scan), and its size and the process's peak memory are
// written to docs/verification/fix-large-media.txt. Run:
//   node --import tsx packages/media-studio/scripts/large-media-proof.ts
import { execFileSync } from "node:child_process";
import { createReadStream, mkdtempSync, rmSync, statSync, writeFileSync }
  from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createStudioMedia } from "../src";
import { openFileFiles } from "../../host-file/src/files";
import { ffLimit } from "../../../tools/lib/ff-limit.mjs";

const MB = 1024 * 1024;
const clock = { now: async () => ({ ok: true as const,
  instant: new Date().toISOString() }) } as never;
const C = "demo-bakery";
const lines: string[] = [];
const say = (s: string) => { lines.push(s); console.log(s); };

const dir = mkdtempSync(join(tmpdir(), "large-media-"));
const clip = join(dir, "clip.mp4");

async function peak<T>(run: () => Promise<T>) {
  const base = process.memoryUsage();
  let rss = 0, ab = 0;
  const t = setInterval(() => {
    const m = process.memoryUsage();
    rss = Math.max(rss, m.rss - base.rss);
    ab = Math.max(ab, m.arrayBuffers - base.arrayBuffers);
  }, 10);
  const t0 = Date.now();
  try { return { value: await run(), rss, ab, ms: Date.now() - t0 }; }
  finally { clearInterval(t); }
}
const sha = (p: string) => new Promise<string>((ok) => {
  const h = createHash("sha256");
  createReadStream(p).on("data", (c) => h.update(c))
    .on("end", () => ok(h.digest("hex")));
});
const probe = (p: string) => JSON.parse(execFileSync("ffprobe", ["-v",
  "error", "-show_entries", "format=duration,size,bit_rate:stream="
  + "codec_name,width,height", "-of", "json", p],
  ffLimit("ffprobe")).toString());

async function main() {
  // 1. The clip: 1080p, constant 80 Mb/s for 62 s, about 620 MB.
  execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i",
    "testsrc2=size=1920x1080:rate=30", "-f", "lavfi", "-i",
    "sine=frequency=440", "-t", "62", "-c:v", "libx264", "-preset",
    "ultrafast", "-b:v", "80M", "-minrate", "80M", "-maxrate", "80M",
    "-bufsize", "80M", "-x264-params", "nal-hrd=cbr", "-c:a", "aac",
    "-movflags", "+faststart", clip],
  { stdio: "inherit", ...ffLimit("ffmpeg", [], 62) });
  const size = statSync(clip).size;
  say(`clip made by ffmpeg: ${size} bytes (${(size / MB).toFixed(1)} MiB)`);
  const files = openFileFiles(join(dir, "store"), clock);
  const base = process.memoryUsage();
  say(`process before: rss ${(base.rss / MB).toFixed(0)} MiB`);

  // 2. In: the clip goes into the store from its path.
  const put = await peak(() => files.putFile(C, { purpose: "media",
    path: clip }));
  if (!put.value.ok) throw new Error(put.value.message);
  const ref = put.value.ref;
  say(`putFile: ${put.value.size} bytes in ${put.ms} ms; peak growth `
    + `rss ${(put.rss / MB).toFixed(1)} MiB, buffers `
    + `${(put.ab / MB).toFixed(1)} MiB; ref ${ref}`);

  // 3. One order step that reads it: the studio's analysis of the ref.
  const media = createStudioMedia({ files, clock, workRoot: dir });
  const step = await peak(() => media.analyse(C, ref));
  const a = step.value as { ok: boolean; message?: string;
    analysis?: { parts: { technical?: { container?: string;
      durationMs?: number; video?: object } } } };
  if (!a.ok) throw new Error(String(a.message));
  const t = a.analysis!.parts.technical!;
  say(`analyse (reads the film from the store, ffprobe + frames + scan): `
    + `${step.ms} ms; peak growth rss ${(step.rss / MB).toFixed(1)} MiB, `
    + `buffers ${(step.ab / MB).toFixed(1)} MiB`);
  say(`analysis: container ${t.container}, duration ${t.durationMs} ms, `
    + `video ${JSON.stringify(t.video)}`);

  // 4. Out: read back as a stream into a file; the same bytes.
  const out = join(dir, "back.mp4");
  const back = await peak(() => files.readToFile(C, ref, out));
  if (!back.value.ok) throw new Error(back.value.message);
  say(`readToFile: ${back.value.size} bytes in ${back.ms} ms; peak growth `
    + `rss ${(back.rss / MB).toFixed(1)} MiB, buffers `
    + `${(back.ab / MB).toFixed(1)} MiB`);
  const same = await sha(out) === await sha(clip);
  say(`sha-256 of the clip equals that of the copy read back: ${same}`);
  say(`ffprobe of the copy read back: ${JSON.stringify(probe(out))}`);
  const worst = Math.max(put.rss, step.rss, back.rss);
  say(`worst peak growth of this process: ${(worst / MB).toFixed(1)} MiB `
    + `for a file of ${(size / MB).toFixed(1)} MiB `
    + `(${(100 * worst / size).toFixed(1)}%)`);
  if (!same || worst > size / 4) throw new Error("the proof failed");
}

main().then(() => {
  const head = ["# fix-large-media: a 600 MB clip through the store "
    + "(LEDGER 4wj)", "",
  `Run on ${new Date().toISOString().slice(0, 10)}, free: ffmpeg and `
    + "ffprobe on this machine, the local-disk store, no paid service, "
    + "no real order. The clip is made in a temp folder and removed; "
    + "nothing large is committed. Memory is this process's (ffmpeg and "
    + "ffprobe run as child programs and are not counted).", ""];
  writeFileSync(join(process.cwd(), "docs/verification/"
    + "fix-large-media.txt"), [...head, ...lines, ""].join("\n"));
}).finally(() => rmSync(dir, { recursive: true, force: true }));
