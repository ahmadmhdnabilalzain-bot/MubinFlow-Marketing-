// The one tar of a frame set, as the workspace door takes it: AVIF
// frames of both sizes under their weights, and `set.json`.
import path from "node:path";
import sharp from "sharp";
import { FRAME_SHAPE, type FrameShape } from "./frame-set";
import { tarOf, type TarFile } from "./tar";

/** The sharpest change between neighbours that a soft shadow makes, in
 * levels of 255. */
const STEP = 12;
/** Read this far inside: a denoiser leaves odd pixels on the border. */
const IN = 2;

/** Where something hard crosses the top or a side of a picture. */
async function edgeAt(file: string): Promise<string> {
  const { data, info: { width, height, channels } } = await sharp(file)
    .raw().toBuffer({ resolveWithObject: true });
  const step = (x: number, y: number, x2: number, y2: number) =>
    [0, 1, 2].some((c) => Math.abs(data[(y * width + x) * channels + c]!
      - data[(y2 * width + x2) * channels + c]!) > STEP)
      ? ` at ${x},${y}` : "";
  let found = "";
  const last = width - 1 - IN;
  for (let x = IN + 1; x <= last && !found; x++) {
    found = step(x, IN, x - 1, IN);
  }
  for (let y = IN + 1; y < height - IN && !found; y++) {
    found = step(IN, y, IN, y - 1) || step(last, y, last, y - 1);
  }
  return found;
}

/** Throws where a floor edge, or a subject cut by the frame, is in a
 * picture of the set. A soft shadow may reach the side. */
export async function checkEdges(frames: string[]): Promise<void> {
  for (const f of frames) {
    const found = await edgeAt(f);
    if (found) {
      throw new Error(`${path.basename(f)}: an edge reaches the side of `
        + `the frame${found}`);
    }
  }
}

async function encoded(frames: string[], name: string,
  maxBytes: number): Promise<TarFile[]> {
  for (const quality of [55, 45, 35]) {
    const out: TarFile[] = [];
    for (const [i, f] of frames.entries()) {
      out.push({ path: `${name}/f${String(i).padStart(3, "0")}.avif`,
        data: await sharp(f).avif({ quality, effort: 4 }).toBuffer() });
    }
    if (out.reduce((n, x) => n + x.data.length, 0) <= maxBytes) return out;
  }
  throw new Error(`the ${name} frames stay over ${maxBytes} bytes`);
}

/** The tar of the picture files of both sets; `source` names what they
 * were rendered from. */
export async function frameTar(o: { desk: string[]; phone: string[];
  source: string; shape?: FrameShape }): Promise<Buffer> {
  const shape = o.shape ?? FRAME_SHAPE;
  const counts = { desk: o.desk.length, phone: o.phone.length };
  const made = tarOf([{ path: "set.json",
    data: Buffer.from(JSON.stringify({ source: o.source, counts })) },
  ...await encoded(o.desk, "desk", shape.desk.maxBytes),
  ...await encoded(o.phone, "phone", shape.phone.maxBytes)]);
  if (!made.ok) throw new Error(`cannot pack ${made.name}`);
  return Buffer.from(made.tar);
}
