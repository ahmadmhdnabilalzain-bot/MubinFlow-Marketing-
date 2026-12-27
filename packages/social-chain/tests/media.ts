// Test media made with ffmpeg sources, plus invented accounts built
// from it. Nothing is downloaded; no real account appears here.
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import path from "node:path";
import type { OcrReading, Post } from "@payroll/marketing-ig-study";

const SIZE = "180x320";
const ff = (...a: string[]) => execFileSync("ffmpeg",
  ["-v", "error", "-y", ...a]);
const tone = (f: number) => ["-f", "lavfi", "-i",
  `sine=frequency=${f}:duration=3`];
const enc = ["-pix_fmt", "yuv420p", "-shortest"];

export interface Pool {
  reels: string[]; silent: string; sharp: string[]; soft: string[];
}

/** ffmpeg's gradients take random colours unless both are given. */
const colours = (i: number) => {
  const hex = (n: number) => (n % 256).toString(16).padStart(2, "0");
  const rgb = (a: number) => `0x${hex(a)}${hex(a * 3 + 85)}${
    hex(a * 7 + 170)}`;
  return `:c0=${rgb(i * 67 + 20)}:c1=${rgb(i * 29 + 140)}`;
};

function image(dir: string, name: string, seed: number, soft: boolean) {
  ff("-f", "lavfi", "-i", `gradients=size=320x320:seed=${seed}`
    + `:duration=1:speed=0.01:type=linear${colours(seed)}`, "-frames:v", "1",
  "-vf",
  `drawbox=x=${(seed * 13) % 200}:y=${(seed * 29) % 200}:w=90:h=60`
    + `:color=white:t=fill${soft ? ",gblur=sigma=14" : ""}`,
  path.join(dir, name));
  return path.join(dir, name);
}

export function makePool(dir: string): Pool {
  mkdirSync(dir, { recursive: true });
  const reel = (n: string, src: string, f: number) => {
    ff("-f", "lavfi", "-i", `${src}=size=${SIZE}:rate=15:duration=3`,
      ...tone(f), ...enc, path.join(dir, n));
    return path.join(dir, n);
  };
  const reels = [reel("r0.mp4", "testsrc", 440),
    reel("r1.mp4", "testsrc2", 330)];
  ff("-f", "lavfi", "-i", `gradients=size=${SIZE}:rate=15:duration=3`
    + `:seed=9${colours(9)}`, "-pix_fmt", "yuv420p", path.join(dir, "s0.mp4"));
  return { reels, silent: path.join(dir, "s0.mp4"),
    sharp: [1, 2, 3, 4].map((n) => image(dir, `p${n}.jpg`, n + 20, false)),
    soft: [1, 2, 3].map((n) => image(dir, `q${n}.jpg`, n + 40, true)) };
}

export type Slot = "pic" | "reel" | "motion" | "car";
export interface Made {
  posts: Post[]; files: Record<string, string>;
  ocr: Record<string, OcrReading>;
}

/** Posts newest first; `slots[n]` says what post n is. */
export function made(handle: string, slots: Slot[], pool: Pool,
  soft: boolean): Made {
  const out: Made = { posts: [], files: {}, ocr: {} };
  const imgs = soft ? pool.soft : pool.sharp;
  slots.forEach((slot, n) => {
    const id = `${handle}_${String(n).padStart(2, "0")}`;
    const takenAt = new Date(Date.UTC(2026, 10, 30)
      - n * 2 * 86_400_000).toISOString();
    const base = { id, takenAt, likes: 20 + n, comments: n % 4,
      views: null as number | null };
    const add = (kind: Post["kind"], files: string[],
      type: "image" | "video", caption: string, views: number | null) => {
      const media = files.map((f, i) => {
        const url = `https://cdn.example/${id}/${i}`;
        out.files[url] = f;
        return { url, type };
      });
      out.posts.push({ ...base, kind, caption, media, views });
    };
    const img = (k: number) => imgs[(n + k) % imgs.length]!;
    if (slot === "reel") add("video", [pool.reels[n % 2]!], "video",
      `Reel ${n} of ${handle}: a look at piece ${n * 7}`, 200 + n);
    else if (slot === "motion") {
      add("video", [pool.silent], "video", `Offer ${n}: free delivery`,
        150 + n);
      out.ocr[id] = { text: "Free delivery in Dubai", cutOff: false };
    } else if (slot === "car") add("carousel", [img(0), img(1)], "image",
      `Slides ${n}: the range, item ${n * 3}`, null);
    else add("image", [img(0)], "image", `Post ${n} item ${n * 5}`, null);
  });
  return out;
}

/** A repeating pattern of slots, `n` long. */
export const pattern = (n: number, kinds: Slot[]): Slot[] =>
  Array.from({ length: n }, (_, i) => kinds[i % kinds.length]!);
