// WebP: lossy at quality 82 with a lossless alpha plane, from the
// libwebp WebAssembly build in @jsquash/webp (Apache-2.0; libwebp is
// BSD-3). Async, because the codec starts asynchronously. The check
// decodes the file again and reads size and transparency.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import decode, { init as initDec } from "@jsquash/webp/decode.js";
import encode, { init as initEnc } from "@jsquash/webp/encode.js";
import type { Check } from "./checks";
import type { Image } from "./raster";

export const WEBP_QUALITY = 82;
export const WEBP_WIDTHS = [400, 800];

let ready: Promise<void> | undefined;

function start(): Promise<void> {
  ready ??= (async () => {
    const root = dirname(createRequire(import.meta.url)
      .resolve("@jsquash/webp/package.json"));
    const mod = (f: string) =>
      WebAssembly.compile(readFileSync(join(root, "codec", f)));
    await initEnc(await mod("enc/webp_enc.wasm"));
    await initDec(await mod("dec/webp_dec.wasm"));
  })();
  return ready;
}

export async function encodeWebp(im: Image,
  quality = WEBP_QUALITY): Promise<Buffer> {
  await start();
  const out = await encode({ data: new Uint8ClampedArray(im.data),
    width: im.w, height: im.h, colorSpace: "srgb" } as ImageData,
  { quality });
  return Buffer.from(out);
}

export async function webpCheck(file: string, webp: Buffer,
  want: { w: number; h: number; clear: boolean }): Promise<Check> {
  await start();
  const bad: string[] = [];
  if (webp.toString("latin1", 0, 4) !== "RIFF" ||
    webp.toString("latin1", 8, 12) !== "WEBP") bad.push("not a WebP");
  if (!bad.length) {
    const im = await decode(webp.buffer.slice(webp.byteOffset,
      webp.byteOffset + webp.byteLength) as ArrayBuffer);
    if (im.width !== want.w || im.height !== want.h) {
      bad.push(`${im.width}x${im.height}, wanted ${want.w}x${want.h}`);
    }
    const a = (i: number) => im.data[i * 4 + 3]!;
    let solid = 0, clear = 0;
    for (let i = 0; i < im.width * im.height; i++) {
      if (a(i) > 200) solid++; else if (a(i) === 0) clear++;
    }
    if (solid === 0) bad.push("no artwork");
    if (want.clear && (a(0) !== 0 || clear === 0)) {
      bad.push("the corner is not transparent");
    }
    if (!want.clear && clear > 0) bad.push("a clear pixel on a ground");
  }
  return { name: "webp", ok: bad.length === 0,
    detail: bad.length ? bad.map((b) => `${file}: ${b}`) :
      [`${file}: ${want.w}x${want.h}, alpha as asked`] };
}
