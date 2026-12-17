// One reel frame before and after the screen fix (overlay.ts).
// Usage: node --import tsx reel-screen.mts <photo> <out.jpg>
import { execFileSync } from "node:child_process";
import os from "node:os";
import path from "node:path";
import { screen } from "../../packages/piece-make/src/overlay.ts";
import { renderText } from "../../packages/piece-make/src/overlay.ts";
const [photo, out] = process.argv.slice(2) as [string, string];
const d = path.join(os.tmpdir(), "reel-screen"); execFileSync("mkdir", ["-p", d]);
const ff = (a: string[]) => execFileSync("ffmpeg", ["-loglevel", "error", "-y", ...a]);
const c = { width: 540, height: 960, fps: 10 };
const base = path.join(d, "base.mp4"), over = path.join(d, "t.mp4");
ff(["-loop", "1", "-i", photo, "-t", "1", "-r", "10", "-vf", "scale=540:960:force_original_aspect_ratio=increase,crop=540:960,format=yuv420p", base]);
const brand = { name: "x", colours: { ground: "#000000", ink: "#ffffff", accent: "#f2a900" }, fonts: { display: "sans-serif", body: "sans-serif" } };
await renderText("Afternoon tea, the slow way", 1, brand, c, over);
const after = path.join(d, "after.mp4"); await screen(base, over, after, 1, c, { y: 0.34, h: 0.3, alpha: 0.6 });
const before = path.join(d, "before.mp4");
ff(["-i", base, "-i", over, "-filter_complex", "[0:v]drawbox=x=0:y=326:w=iw:h=288:color=black@0.6:t=fill[b];[1:v]scale=540:960:force_original_aspect_ratio=increase,crop=540:960,tpad=stop_mode=clone:stop_duration=2,format=yuv420p[t];[b]format=yuv420p[bb];[bb][t]blend=all_mode=screen:shortest=1[o]", "-map", "[o]", "-t", "1", before]);
ff(["-i", before, "-i", after, "-filter_complex", "[0]select=eq(n\\,3)[a];[1]select=eq(n\\,3)[b];[a][b]hstack", "-frames:v", "1", out]);
