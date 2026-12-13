// A recorded TakeMaker: no service is called. Each take is a clip made
// by FFmpeg (`testsrc2`), with faults planted by shot and take number:
// a blurred take, a take of the wrong frame size, a take that is too
// short, a frozen take. Costs are the sheet's, unless set otherwise.
import path from "node:path";
import { ffmpeg } from "./ff";
import type { Made, Micros, TakeMaker, TakeRequest } from "./types";

export type Fault = "blur" | "size" | "short" | "frozen";

export interface RecordedTakes {
  /** Faults by `shotId:take` (take counts from 1). */
  faults?: Record<string, Fault>;
  /** What each take costs, AED micros (and what it estimates at). */
  cost: Micros | ((r: TakeRequest) => Micros);
  /** What the call really costs, when it differs from the estimate. */
  actual?: (r: TakeRequest) => Micros;
}

const HUE = (id: string) => (id.length * 37 + id.charCodeAt(id.length - 1)
  * 11) % 360;

/** The picture filter of one take, by its fault. */
function chain(r: TakeRequest, fault: Fault | undefined): string {
  const hue = `hue=h=${HUE(r.shot.id)}`;
  // Good takes differ a little in softness, so the sharpest wins.
  const soft = 0.35 * (r.take - 1);
  const base = soft > 0 ? `${hue},gblur=sigma=${soft}:steps=1` : hue;
  if (fault === "blur") return `${hue},gblur=sigma=14:steps=2`;
  if (fault === "frozen") return `${hue},loop=loop=-1:size=1:start=5`;
  return base;
}

function sizeOf(r: TakeRequest, f: Fault | undefined) {
  return f === "size" ? "1280x720" : `${r.width}x${r.height}`;
}

export function recordedTakes(o: RecordedTakes): TakeMaker & {
  calls: TakeRequest[] } {
  const calls: TakeRequest[] = [];
  const price = (r: TakeRequest) =>
    typeof o.cost === "function" ? o.cost(r) : o.cost;
  return {
    calls,
    estimate: async (r) => price(r),
    async generate(r, dir): Promise<Made> {
      calls.push(r);
      const f = o.faults?.[`${r.shot.id}:${r.take}`];
      const secs = f === "short" ? r.seconds * 0.4 : r.seconds;
      const file = path.join(dir, `${r.shot.id}-c${r.clip + 1}-t`
        + `${r.take}.mp4`);
      await ffmpeg(["-f", "lavfi", "-i", `testsrc2=s=${sizeOf(r, f)}:`
        + `r=${r.fps}:d=${secs}`, "-vf", `${chain(r, f)},format=yuv420p`,
      "-t", String(secs), "-c:v", "libx264", "-preset", "ultrafast",
      "-crf", "16", file]);
      return { file, costAedMicros: (o.actual ?? price)(r) };
    },
  };
}
