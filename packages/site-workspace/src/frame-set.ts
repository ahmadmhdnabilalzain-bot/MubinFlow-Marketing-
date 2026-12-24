// A scroll sequence arrives as one file: a plain tar of `set.json` and
// AVIF frames, `desk/f000.avif` and on, and a narrower, shorter set for
// phones. The set is checked as a whole and every file the page asks
// for is made from it here: the WebP copies, the 720 wide desk set and
// the stills. Nothing is written unless all of it is right.
import sharp from "sharp";
import { WorkspaceRefusal } from "./confine";
import { untarOf } from "./tar";

type Size = { width: number; height: number };
type Part = Size & { count: number; maxBytes: number };
export type FrameShape = { desk: Part & { small: Size }; phone: Part };

/** What the scroll starter reads (`SETS` in its `src/seq.js`). The
 * weights are what one visitor may download of AVIF, low enough that a
 * set with its copies fits the workspace's 40 MB [judgment]. */
export const FRAME_SHAPE: FrameShape = {
  desk: { count: 150, width: 1440, height: 900, maxBytes: 8_000_000,
    small: { width: 720, height: 450 } },
  phone: { count: 60, width: 450, height: 900, maxBytes: 2_500_000 },
};

/** The stills of the starter, as frames of a 150 frame film. */
const STILLS = [0, 100, 149];
/** Frames converted at one time. */
const AT_ONCE = 8;

export type FrameFile = { path: string; data: Buffer };

const no = (message: string) =>
  new WorkspaceRefusal("bad-input", `the frame set is refused: ${message}`);
const nameOf = (i: number) => `f${String(i).padStart(3, "0")}`;

function sourceOf(json: Buffer | undefined): string {
  if (!json) throw no("it has no set.json");
  let at: unknown;
  try {
    at = (JSON.parse(json.toString("utf8")) as { source?: unknown }).source;
  } catch { throw no("set.json is not JSON"); }
  if (typeof at !== "string") throw no("set.json names no source file");
  return at;
}

/** The frames of one set in order, each an AVIF of the set's size. */
async function framesOf(files: Map<string, Buffer>, set: string,
  want: Part): Promise<Buffer[]> {
  const held = [...files.keys()].filter((k) => k.startsWith(`${set}/`));
  if (held.length !== want.count) {
    throw no(`${set} holds ${held.length} frames of ${want.count}`);
  }
  const frames: Buffer[] = [];
  let bytes = 0;
  for (let i = 0; i < want.count; i++) {
    const name = `${set}/${nameOf(i)}.avif`;
    const data = files.get(name);
    if (!data) throw no(`${held.find((k) => k > name) ?? set} is there `
      + `and ${name} is not`);
    const m = await sharp(data).metadata().catch(() => null);
    if (m?.compression !== "av1") throw no(`${name} is not an AVIF picture`);
    if (m.width !== want.width || m.height !== want.height) {
      throw no(`${name} is ${m.width} x ${m.height}, not ${want.width} x `
        + `${want.height}`);
    }
    bytes += data.length;
    frames.push(data);
  }
  if (bytes > want.maxBytes) {
    throw no(`the ${set} frames weigh ${bytes} bytes, over ${want.maxBytes}`);
  }
  return frames;
}

/** `made(i)` for each of `n` frames, a few at a time, in order. */
async function inTurn<T>(n: number, made: (i: number) => Promise<T>) {
  const out: T[] = [];
  for (let at = 0; at < n; at += AT_ONCE) {
    out.push(...await Promise.all(Array.from(
      { length: Math.min(AT_ONCE, n - at) }, (_, k) => made(at + k))));
  }
  return out;
}

const webp = (data: Buffer) => sharp(data).webp({ quality: 80 }).toBuffer();

async function setFiles(dir: string, frames: Buffer[], small?: Size) {
  const made = await inTurn(frames.length, async (i) => {
    let avif = frames[i]!;
    if (small) {
      avif = await sharp(avif).resize(small.width, small.height)
        .avif({ quality: 55, effort: 2 }).toBuffer();
    }
    return [{ path: `${dir}/${nameOf(i)}.avif`, data: avif },
      { path: `${dir}/${nameOf(i)}.webp`, data: await webp(avif) }];
  });
  return made.flat();
}

/** The stills, cut from the frames at the same place in each set. */
async function stillsOf(set: string, frames: Buffer[]) {
  return Promise.all(STILLS.map(async (id) => ({
    path: `still/${set}-${id}.webp`,
    data: await webp(frames[Math.round(id / STILLS.at(-1)!
      * (frames.length - 1))]!) })));
}

/** Checks the set and makes every file of it. */
export async function frameFiles(tar: Buffer, shape: FrameShape):
  Promise<{ source: string; files: FrameFile[] }> {
  const read = untarOf(tar);
  if (!read.ok) throw no(read.why);
  const held = new Map(read.files.map((f) => [f.path, Buffer.from(f.data)]));
  const source = sourceOf(held.get("set.json"));
  const odd = [...held.keys()].find((k) => k !== "set.json"
    && !/^(desk|phone)\/f\d{3}\.avif$/.test(k));
  if (odd !== undefined) throw no(`${odd} is not a frame of a set`);
  const desk = await framesOf(held, "desk", shape.desk);
  const phone = await framesOf(held, "phone", shape.phone);
  try {
    const files = [
      ...await setFiles("desk-l", desk),
      ...await setFiles("desk-s", desk, shape.desk.small),
      ...await setFiles("phone", phone),
      ...await stillsOf("desk", desk),
      ...await stillsOf("phone", phone),
    ];
    return { source, files };
  } catch { throw no("a frame could not be read whole"); }
}

/** The bytes of each set and format: what a visitor would download. */
export function weightsOf(files: FrameFile[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const f of files) {
    const [set, name] = f.path.split("/") as [string, string];
    const key = `${set} ${name.slice(name.lastIndexOf(".") + 1)}`;
    out[key] = (out[key] ?? 0) + f.data.length;
  }
  return out;
}
