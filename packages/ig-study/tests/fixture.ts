// A made-up account of 40 posts: 12 tiny videos (two near-duplicates,
// one silent and static, one with a hook change at 1 s), 10 carousels
// and 18 pictures. Everything is made with ffmpeg test sources.
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import path from "node:path";
import type { Post } from "../src";

const SIZE = "180x320";
const ff = (...a: string[]) => execFileSync("ffmpeg",
  ["-v", "error", "-y", ...a]);
/** ffmpeg's gradients take random colours unless both are given, and its
 * seed does not fix them: each picture is given its own two. */
const colours = (i: number) => {
  const hex = (n: number) => (n % 256).toString(16).padStart(2, "0");
  const rgb = (a: number) => `0x${hex(a)}${hex(a * 3 + 85)}${
    hex(a * 7 + 170)}`;
  return `:c0=${rgb(i * 67 + 20)}:c1=${rgb(i * 29 + 140)}`;
};
const tone = (f: number, extra = "") => ["-f", "lavfi", "-i",
  `sine=frequency=${f}:duration=4${extra}`];
const enc = ["-pix_fmt", "yuv420p", "-shortest"];

function video(dir: string, name: string, src: string, audio: string[],
  vf = "null") {
  ff("-f", "lavfi", "-i", `${src}=size=${SIZE}:rate=15:duration=4`, ...audio,
    "-vf", vf, ...enc, path.join(dir, name));
}

/** Video name -> how it was made (the comment says what it tests). */
export function makeVideos(dir: string): string[] {
  mkdirSync(dir, { recursive: true });
  video(dir, "v00.mp4", "testsrc", tone(440));
  video(dir, "v01.mp4", "testsrc", tone(440), "eq=brightness=0.02");
  video(dir, "v02.mp4", "testsrc2", tone(330));
  video(dir, "v03.mp4", "rgbtestsrc", tone(220));
  // silent and static: no audio, one flat colour
  ff("-f", "lavfi", "-i", `color=c=gray:size=${SIZE}:rate=15:duration=4`,
    ...enc, path.join(dir, "v04.mp4"));
  // hook change at 1 s: red, then a test pattern
  ff("-f", "lavfi", "-i", `color=c=red:size=${SIZE}:rate=15:duration=1`,
    "-f", "lavfi", "-i", `testsrc2=size=${SIZE}:rate=15:duration=3`,
    ...tone(550), "-filter_complex", "[0:v][1:v]concat=n=2:v=1[o]",
    "-map", "[o]", "-map", "2:a", ...enc, path.join(dir, "v05.mp4"));
  // a cut at 2 s
  ff("-f", "lavfi", "-i", `smptebars=size=${SIZE}:rate=15:duration=2`,
    "-f", "lavfi", "-i",
    `gradients=size=${SIZE}:rate=15:duration=2:seed=5${colours(6)}`,
    ...tone(260), "-filter_complex", "[0:v][1:v]concat=n=2:v=1[o]",
    "-map", "[o]", "-map", "2:a", ...enc, path.join(dir, "v06.mp4"));
  ff("-f", "lavfi", "-i",
    `gradients=size=${SIZE}:rate=15:duration=4${colours(7)}`, ...tone(300),
    ...enc, path.join(dir, "v07.mp4"));
  video(dir, "v08.mp4", "rgbtestsrc", tone(280), "negate");
  video(dir, "v09.mp4", "testsrc2", tone(310), "hue=h=200");
  // clipped audio: a loud tone pushed past full scale
  video(dir, "v10.mp4", "testsrc2", ["-f", "lavfi", "-i",
    "sine=frequency=200:duration=4,volume=12,alimiter=limit=1:level=0"],
  "hue=h=90");
  // blurred
  video(dir, "v11.mp4", "testsrc", tone(240), "gblur=sigma=25");
  return Array.from({ length: 12 }, (_, i) =>
    `v${String(i).padStart(2, "0")}.mp4`);
}

/** The picture's number as six black or white bands, then one of each:
 * a band is 7 of the hash's 64 cells, so no two pictures are within 6
 * bits, whatever their colours. */
const bands = (i: number) => [0, 1, 2, 3, 4, 5]
  .map((k) => (i >> k) % 2).concat(0, 1)
  .map((bit, row) => `drawbox=x=0:y=${row * 40}:w=280:h=40:color=${
    bit ? "white" : "black"}:t=fill`).join(",");

export function makeImages(dir: string, n: number): string[] {
  mkdirSync(dir, { recursive: true });
  return Array.from({ length: n }, (_, i) => {
    const f = `i${String(i).padStart(2, "0")}.jpg`;
    ff("-f", "lavfi", "-i", `gradients=size=320x320:seed=${i + 11}`
      + `:duration=1:speed=0.01:type=linear${colours(i)}`, "-frames:v", "1",
    "-vf", bands(i), path.join(dir, f));
    return f;
  });
}

export interface Fixture { posts: Post[]; files: Record<string, string> }

const VIDEO_AT = [0, 3, 5, 7, 9, 11, 14, 17, 21, 25, 29, 33];
const CAROUSEL_AT = [1, 6, 10, 15, 19, 23, 27, 31, 35, 38];

export function makeAccount(root: string, handle: string): Fixture {
  const vids = makeVideos(path.join(root, "src-v"));
  const imgs = makeImages(path.join(root, "src-i"), 18 + 20);
  const files: Record<string, string> = {};
  const posts: Post[] = [];
  let vi = 0;
  let ii = 0;
  for (let n = 0; n < 40; n++) {
    // Newest first, as Instagram lists: post 0 is the most recent.
    const takenAt = new Date(Date.UTC(2026, 7, 1)
      + (39 - n) * 3 * 86_400_000)
      .toISOString();
    const id = `${handle}_${String(n).padStart(2, "0")}`;
    const base = { id, takenAt, likes: 10 + n, comments: n % 5,
      views: null as number | null };
    if (VIDEO_AT.includes(n)) {
      const f = vids[vi++]!;
      const url = `https://cdn.example/${id}/${f}`;
      files[url] = path.join(root, "src-v", f);
      posts.push({ ...base, kind: "video", views: 100 + n,
        caption: vi === 2 ? "New oak cot, hand finished in Dubai"
          : vi === 1 ? "New oak cot, hand finished in Dubai today"
            : `Reel ${n}: a look at piece number ${n * 7}`,
        media: [{ url, type: "video" }] });
      continue;
    }
    const slides = CAROUSEL_AT.includes(n) ? 2 : 1;
    const media = Array.from({ length: slides }, () => {
      const f = imgs[ii++]!;
      const url = `https://cdn.example/${id}/${f}`;
      files[url] = path.join(root, "src-i", f);
      return { url, type: "image" as const };
    });
    posts.push({ ...base, kind: slides > 1 ? "carousel" : "image",
      caption: n === 12 || n === 13 ? "Sale: free delivery on every crib"
        : `Post ${n} ${"abcdefghij".slice(0, n % 7)} item ${n * 3}`, media });
  }
  return { posts, files };
}
