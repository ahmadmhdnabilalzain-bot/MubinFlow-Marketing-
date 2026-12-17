// Shared by the tests: a made-up tea house and a photo drawn in code.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { SlideInput, SocialBrand } from "../src/types";

export const BRAND: SocialBrand = { name: "Majlis Tea House",
  handle: "@majlis.tea", colours: { ground: "#F6EBDD", ink: "#3A2417",
    accent: "#B4572B", accentInk: "#FFF6EA" } };

/** A pale, hostile palette: light accent on a light ground. */
export const PALE: SocialBrand = { name: "Pale Co",
  colours: { ground: "#FAFAF2", ink: "#2A2A2A", accent: "#F2E2A0" } };

export const EN = { headline: "Afternoon tea, the slow way",
  kicker: "Now open in Al Barsha", stat: "AED 49",
  body: "Brass pots, fresh mint and dates. Come for one glass.",
  cta: "Book a table" };
export const AR = { headline: "شاي العصر على مهل",
  kicker: "افتتحنا في البرشاء", stat: "٤٩ درهم",
  body: "إبريق نحاسي ونعناع طازج وتمر. تعال لكوب واحد.",
  cta: "احجز طاولتك" };

export function tmp(name: string): string {
  const d = path.join(os.tmpdir(), "social-templates-test", name);
  fs.rmSync(d, { recursive: true, force: true });
  fs.mkdirSync(d, { recursive: true });
  return d;
}

/** A 64x80 stripe picture as an SVG-free PNG would be heavy; a flat
 * orange JPEG-like file is enough: a 1x1 PNG, stretched by cover. */
export function photo(dir: string): string {
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAD"
    + "UlEQVR4nGNgYPj/HwADAgH/WZ7OpgAAAABJRU5ErkJggg==", "base64");
  const f = path.join(dir, "photo.png");
  fs.writeFileSync(f, png);
  return f;
}

export const input = (o: Partial<SlideInput> = {}): SlideInput =>
  ({ role: "post", shape: "4:5", lang: "en", brand: BRAND,
    family: "hearth", copy: EN, index: 1, total: 3, proof: true, ...o });
