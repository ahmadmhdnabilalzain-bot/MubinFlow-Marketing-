import {
  assertRate, CLASSES,
} from "../../../tools/lib/frame-rate.mjs";
import { spawn } from "node:child_process";
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { compose, type Piece } from "./compose";
import { brandTokens, type BrandInput, type Format } from "./tokens";
import { assetFile } from "./templates/util";

export type RenderOptions = {
  out: string;
  /** Working folder for the composition; defaults beside the output. */
  work?: string;
  format?: Format;
  fps?: number;
  /** "draft" is fastest; tests use it. */
  quality?: "draft" | "looks" | "delivery";
};

export type RenderResult = { out: string; work: string; log: string };

function bin(): string {
  const req = createRequire(import.meta.url);
  const pkg = req.resolve("hyperframes/package.json");
  return join(dirname(pkg), "bin", "hyperframes.mjs");
}

/** Write the composition and its fonts into a project folder. */
export function writeProject(
  piece: Piece,
  brand: BrandInput,
  work: string,
  format: Format,
  fps: number,
): string {
  const t = brandTokens.parse(brand);
  const clip = compose(piece, t, format, fps);
  mkdirSync(join(work, "fonts"), { recursive: true });
  for (const f of t.fonts.files) {
    copyFileSync(f.file, join(work, "fonts", f.file.split("/").pop()!));
  }
  mkdirSync(join(work, "assets"), { recursive: true });
  for (const a of piece.assets ?? []) {
    copyFileSync(a, join(work, "assets", assetFile(a)));
  }
  writeFileSync(join(work, "index.html"), clip.html);
  writeFileSync(
    join(work, "hyperframes.json"),
    JSON.stringify({ paths: { assets: "assets" } }, null, 2),
  );
  return join(work, "index.html");
}

/** Render one piece to a deterministic MP4 through HyperFrames and
 * FFmpeg. Nothing here reaches the network: fonts are local files and
 * the animation is the runtime in this package. */
export async function renderPiece(
  piece: Piece,
  brand: BrandInput,
  o: RenderOptions,
): Promise<RenderResult> {
  const format = o.format ?? "16:9";
  const fps = assertRate("animation",
    o.fps ?? CLASSES.animation.deliver);
  const work = o.work ?? `${o.out}.work`;
  writeProject(piece, brand, work, format, fps);
  mkdirSync(dirname(o.out), { recursive: true });
  const args = [
    bin(), "render", work, "-o", o.out, "--fps", String(fps),
    "-q", o.quality ?? "looks", "--workers", "1",
  ];
  const log = await run(args);
  return { out: o.out, work, log };
}

function run(args: string[]): Promise<string> {
  return new Promise((resolve, reject) => {
    const p = spawn(process.execPath, args, {
      env: { ...process.env, HYPERFRAMES_NO_TELEMETRY: "1", CI: "1" },
    });
    let buf = "";
    p.stdout.on("data", (d) => (buf += d));
    p.stderr.on("data", (d) => (buf += d));
    p.on("error", reject);
    p.on("close", (code) =>
      code === 0 ? resolve(buf) : reject(new Error(`render failed:\n${buf}`)),
    );
  });
}
