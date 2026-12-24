// The one tar of a frame set, as the workspace door takes it: AVIF
// frames of both sizes under their weights, and `set.json`.
import sharp from "sharp";
import { FRAME_SHAPE, type FrameShape } from "./frame-set";
import { tarOf, type TarFile } from "./tar";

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
