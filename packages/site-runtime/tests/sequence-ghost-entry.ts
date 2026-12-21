// Page script for the sequence ghosting test (follow-ups 3a, item 6).
// Two cut-out frames: frame 0 is a red block on the left, frame 1 a
// small green block on the right, everything else transparent.
import { mountSequence } from "../src/scroll/sequence";
import type { Env } from "../src/capabilities";

const env: Env = { reducedMotion: false, coarsePointer: false,
  saveData: false, webgl: true, lowMemory: false, width: innerWidth,
  dpr: 1 };
const frame = (draw: (c: CanvasRenderingContext2D) => void): string => {
  const c = document.createElement("canvas");
  c.width = 200; c.height = 100;
  draw(c.getContext("2d")!);
  return c.toDataURL("image/png");
};
const srcs = [
  frame((c) => { c.fillStyle = "#e02020"; c.fillRect(0, 0, 100, 100); }),
  frame((c) => { c.fillStyle = "#20c020"; c.fillRect(150, 40, 40, 20); }),
];
document.body.style.cssText = "margin:0;background:#fff";
const sec = document.createElement("section");
sec.style.cssText = "block-size:400vh;position:relative";
const cv = document.createElement("canvas");
cv.style.cssText = "position:sticky;top:0;display:block;"
  + "inline-size:200px;block-size:100px";
sec.append(cv);
document.body.append(sec);
const seq = mountSequence(cv, sec, env, { count: 2, src: (i) => srcs[i]!,
  ahead: 6 });
const alphaAt = (x: number, y: number): number =>
  cv.getContext("2d")!.getImageData(x, y, 1, 1).data[3]!;
(window as never as Record<string, unknown>)["__seq"] = {
  loaded: () => seq.loaded(),
  alpha: alphaAt,
  green: (): number => {
    const d = cv.getContext("2d")!.getImageData(160, 50, 1, 1).data;
    return d[1]! > 150 && d[0]! < 80 ? 1 : 0;
  },
};
