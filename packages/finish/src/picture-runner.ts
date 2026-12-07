// `film_finish`'s act `export-picture` on the finishing package: the
// stored picture sheet names each picture's lossless master and, for
// a layout the plan designed, the composition to render again; the
// files that pass their profiles are stored under the client.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { z } from "zod";
import type {
  FinishAnswer, FinishOutput, FinishRequest, MarketingFiles,
} from "@payroll/marketing/marketing";
import { exportPicture } from "./picture-export";
import type { PictureRender, PictureSource } from "./picture-types";

/** The host's studio, asked for a composition at a canvas: a lossless
 * PNG back, or why not. Where it is not given, no layout is rendered. */
export type LayoutRender = (client: string, composition: string,
  q: { piece: string; ratio: string; width: number; height: number;
    at: number }) =>
  Promise<{ ok: true; bytes: Uint8Array } | { ok: false; message: string }>;

const Sheet = z.strictObject({ pictures: z.array(z.strictObject({
  master: z.string().min(1), ratio: z.string().min(1),
  /** The composition (a stored request sheet) to render again, and
   * the second of it the still is taken at. */
  composition: z.string().min(1).optional(),
  at: z.number().min(0).max(600).optional(),
  /** A composition the designer made for a ratio, over the one above. */
  layouts: z.record(z.string(), z.string().min(1)).optional(),
})).min(1).max(20) });

const no = (code: "refused" | "failed", message: string): FinishAnswer =>
  ({ ok: false, code, message: message.slice(0, 500) });

async function local(files: MarketingFiles, client: string, ref: string,
  to: string): Promise<string | null> {
  const f = await files.read(client, ref);
  if (!f.ok) return f.message;
  fs.writeFileSync(to, f.bytes);
  return null;
}

type One = z.infer<typeof Sheet>["pictures"][number];

function layoutOf(piece: string, client: string, dir: string, p: One,
  render: LayoutRender | undefined): PictureRender | undefined {
  if (!render || (!p.composition && !p.layouts)) return undefined;
  return async (q) => {
    const ref = p.layouts?.[q.ratio] ?? p.composition;
    if (!ref) return { ok: false, message: "no composition for "
      + q.ratio };
    const r = await render(client, ref, { piece, ...q, at: p.at ?? 0 });
    if (!r.ok) return r;
    const file = path.join(dir, `layout-${q.ratio.replace(":", "x")}`
      + `-${q.width}.png`);
    fs.writeFileSync(file, r.bytes);
    return { ok: true, file };
  };
}

async function pictures(files: MarketingFiles, q: FinishRequest,
  dir: string, render: LayoutRender | undefined):
  Promise<PictureSource[] | string> {
  const f = await files.read(q.client, q.timeline);
  if (!f.ok) return `the picture sheet: ${f.message}`;
  let raw: unknown;
  try { raw = JSON.parse(new TextDecoder().decode(f.bytes)); } catch {
    return "the picture sheet is not JSON";
  }
  const s = Sheet.safeParse(raw);
  if (!s.success) return "the picture sheet: " + s.error.issues
    .map((x) => `${x.path.join(".")}: ${x.message}`).join("; ");
  const out: PictureSource[] = [];
  for (const [n, p] of s.data.pictures.entries()) {
    const file = path.join(dir, `master-${n + 1}.png`);
    const why = await local(files, q.client, p.master, file);
    if (why) return `master ${n + 1}: ${why}`;
    const layout = layoutOf(q.piece, q.client, dir, p, render);
    out.push({ master: { file, ratio: p.ratio },
      ...(layout ? { render: layout } : {}) });
  }
  return out;
}

/** The act, as a runner's answer: every file stored, or a refusal in
 * the export's own words. */
export async function pictureAct(o: { files: MarketingFiles;
  work?: string; layout?: LayoutRender; now?: () => number },
q: FinishRequest): Promise<FinishAnswer> {
  const dir = fs.mkdtempSync(path.join(o.work ?? os.tmpdir(), "picture-"));
  try {
    const began = (o.now ?? Date.now)();
    const src = await pictures(o.files, q, dir, o.layout);
    if (typeof src === "string") return no("refused", src);
    const r = await exportPicture({ designedRatios: q.designedRatios ?? [],
      pictures: src, profiles: q.profiles ?? [],
      brandColours: q.brandColours ?? [], out: path.join(dir, "out") });
    if (!r.ok) return no("refused", r.refusals.map((x) =>
      `${x.profile ?? "export"}${x.slide === undefined ? ""
        : ` (slide ${x.slide + 1})`}: ${x.why}`).join("; "));
    const stored: NonNullable<FinishOutput["pictures"]> = [];
    for (const f of r.files) {
      const put = await o.files.put(q.client, { purpose: "media",
        extension: f.file.split(".").pop()!,
        bytes: new Uint8Array(fs.readFileSync(f.file)) });
      if (!put.ok) return no("failed", "a file could not be stored");
      stored.push({ profile: f.profile, slide: f.slide, ref: put.ref,
        ratio: f.ratio, width: f.width, height: f.height, from: f.from,
        encoding: `${f.encoding.format} q${f.encoding.quality} `
          + `${f.encoding.chroma} (${f.encoding.status})` });
    }
    const first = stored[0];
    return { ok: true, out: { ...(first ? { file: first.ref } : {}),
      frames: [],
      measures: { engine: "ffmpeg", files: stored.length },
      device: "cpu", machineMs: (o.now ?? Date.now)() - began,
      pictures: stored } };
  } catch (e) {
    return no("failed", String((e as Error)?.message ?? e));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
