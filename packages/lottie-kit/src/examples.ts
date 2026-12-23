// Two small pieces every product screen needs: a loader and a success
// tick. Both are built from the same parts as any other Lottie we write.
import { animation } from "./build";
import { move, still } from "./ease";
import { ellipse, fill, group, path, stroke, trim }
  from "./shapes";
import type { Lottie } from "./types";

const SIZE = 200;
const MID: [number, number] = [SIZE / 2, SIZE / 2];

export type LoaderOptions = { ink?: string; track?: string; frames?: number };

/** A ring whose arc grows and shrinks while the ring turns; the last
 *  frame equals the first, so it loops with no jump. */
export function loader(o: LoaderOptions = {}): Lottie {
  const n = o.frames ?? 60;
  const ring = (nm: string) => ellipse(nm, [80, 80]);
  const arc = group("arc", [
    ring("ring"),
    trim("trim", {
      start: move([{ t: 0, v: 0, ease: "easeInOut" },
        { t: n / 2, v: 55, ease: "easeInOut" }, { t: n, v: 0 }]),
      end: move([{ t: 0, v: 12, ease: "easeInOut" },
        { t: n / 2, v: 100, ease: "easeInOut" }, { t: n, v: 12 }]),
      offset: move([{ t: 0, v: 0 }, { t: n, v: 360 }]),
    }),
    stroke("ink", o.ink ?? "#0B5D4F", { width: 8, cap: "round" }),
  ], { p: still(MID) });
  const track = group("track", [ring("ring"),
    stroke("track", o.track ?? "#DCE8E4", { width: 8 })], { p: still(MID) });
  return animation({ name: "Loader", width: SIZE, height: SIZE, fps: 30,
    frames: n }, [{ name: "arc", shapes: [arc] },
    { name: "track", shapes: [track] }]);
}

export type TickOptions = { ink?: string; disc?: string; frames?: number };

/** A disc that pops in with a small overshoot, then a tick that draws
 *  itself with trim path. It ends on the finished tick. */
export function successTick(o: TickOptions = {}): Lottie {
  const n = o.frames ?? 45;
  const disc = group("disc", [ellipse("disc", [112, 112]),
    fill("disc fill", o.disc ?? "#0B5D4F")], {
    p: still(MID),
    s: move([{ t: 0, v: [0, 0], ease: "easeOutBack" },
      { t: 16, v: [100, 100] }]),
  });
  const tick = group("tick", [
    path("tick", { c: false, v: [[-24, 2], [-8, 18], [26, -16]],
      i: [[0, 0], [0, 0], [0, 0]], o: [[0, 0], [0, 0], [0, 0]] }),
    trim("trim", { end: move([{ t: 12, v: 0, ease: "easeOut" },
      { t: 32, v: 100 }]) }),
    stroke("tick ink", o.ink ?? "#FFFFFF", { width: 10, cap: "round",
      join: "round" }),
  ], { p: still(MID) });
  return animation({ name: "Success tick", width: SIZE, height: SIZE,
    fps: 30, frames: n }, [{ name: "tick", shapes: [tick] },
    { name: "disc", shapes: [disc] }]);
}
