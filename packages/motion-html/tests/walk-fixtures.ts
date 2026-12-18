import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { deflateSync } from "node:zlib";
import { brand, brandAr } from "./fixtures";
import { marketingDeriveCues, type MarketingWalkthroughInput }
  from "../src";

type Block = { x: number; y: number; w: number; h: number; c: string };

function crc(buf: Buffer): number {
  let c = ~0;
  for (const b of buf) {
    c ^= b;
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const sum = Buffer.alloc(4);
  sum.writeUInt32BE(crc(body));
  return Buffer.concat([len, body, sum]);
}

const rgb = (hex: string) => [1, 3, 5].map((i) =>
  parseInt(hex.slice(i, i + 2), 16));

/** A PNG of flat blocks on a ground: a stand-in for a page capture. */
export function writePng(file: string, w: number, h: number, bg: string,
  blocks: Block[]): void {
  const row = 1 + w * 3;
  const raw = Buffer.alloc(row * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const hit = blocks.find((b) => x >= b.x && x < b.x + b.w
        && y >= b.y && y < b.y + b.h);
      raw.set(rgb(hit ? hit.c : bg), y * row + 1 + x * 3);
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  writeFileSync(file, Buffer.concat([
    Buffer.from("89504e470d0a1a0a", "hex"), chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]));
}

export const BTN_A = { x: 60, y: 300, w: 270, h: 56 };
export const BTN_B = { x: 60, y: 520, w: 270, h: 56 };
export const BANNER = { x: 30, y: 120, w: 330, h: 90 };
export const BOOK = { x: 70, y: 380, w: 250, h: 64 };

export function makeScreens(dir: string): [string, string] {
  mkdirSync(dir, { recursive: true });
  const home = join(dir, "home.png");
  const book = join(dir, "book.png");
  writePng(home, 390, 1700, "#e8edf2", [
    { ...BANNER, c: "#2b3fff" }, { ...BTN_A, c: "#f7c948" },
    { ...BTN_B, c: "#ff6b4a" }]);
  writePng(book, 390, 844, "#f4f6f8", [{ ...BOOK, c: "#4fd1a5" }]);
  return [home, book];
}

const base = (lang: "en" | "ar", files: [string, string],
  format = "9:16"): MarketingWalkthroughInput => ({
  lang, device: "phone",
  anchors: { opening: "Home screen, centred, mark at the top",
    refs: ["soft studio light on brushed metal"] },
  canvas: { format: format as "9:16", safe: 0.7, duration: 6, bpm: 96 },
  art: { background: brand.colours.ground, surface: "#1d2733",
    accent: brand.colours.accent, material: "brushed aluminium",
    lighting: "one soft key from the upper left",
    environment: "studio-void" },
  choreography: { physics: "snappy", beats: [
    { at: 1.2, verb: "tap", screen: "home", target: BTN_A },
    { at: 2.0, verb: "callout", screen: "home", target: BANNER,
      label: lang === "ar" ? "عروض فورية" : "Instant quotes",
      until: 2.9 },
    { at: 2.4, verb: "point", screen: "home", target: BTN_B },
    { at: 5.0, verb: "tap", screen: "book", target: BOOK }] },
  screens: [
    { id: "home", file: files[0], hold: 3, move: { kind: "cut" } },
    { id: "book", file: files[1], hold: 3, move: { kind: "slide" } }],
  camera: { rig: "moving", lens: "soft", moves: [
    { kind: "zoom", at: 4.0, dur: 0.8, screen: "book", rect: BOOK }] },
  words: [{ text: lang === "ar" ? "احجز خلال دقائق" : "Book in minutes",
    in: 0.3, out: 1.9 }],
  audio: { bed: "foley", cues: [] },
});

/** A valid spec, with the cues the choreography asks for. */
export function validSpec(lang: "en" | "ar", files: [string, string],
  format = "9:16"): MarketingWalkthroughInput {
  const s = base(lang, files, format);
  const probe = { ...s, audio: { bed: "foley" as const,
    cues: [{ at: 1, cue: "click" as const }] } };
  const parsed = JSON.parse(JSON.stringify(probe));
  parsed.audio.cues = marketingDeriveCues(parsed);
  return parsed;
}

export const brands = { en: brand, ar: brandAr };
