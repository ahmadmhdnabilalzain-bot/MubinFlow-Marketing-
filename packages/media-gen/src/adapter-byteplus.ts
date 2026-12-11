// BytePlus Seedream (pictures) and Seedance (film) as router adapters.
// They map the request's profile (width, height, length) to what the
// two pages take, then hand over to `byteplus-image.ts` and
// `byteplus-film.ts`, which check the price before the one call.
// Not found on the pages: the pixel size a tier such as "2K" names;
// a tier is chosen here by the long edge (K x 1024), an assumption.
import type { MarketingMediaRequest } from "@payroll/marketing/marketing";
import { refuse } from "./answer";
import { estimateSeedance, makeSeedance } from "./byteplus-film";
import { estimateSeedream, makeSeedream } from "./byteplus-image";
import { BYTEPLUS_PRICES } from "./prices-byteplus";
import type { Sheet } from "./sheet";
import type { Failure, MediaAdapter } from "./types";

const SEEDREAM = ["dola-seedream-5-5-261028",
  "dola-seedream-5-0-flash-260915", "seedream-5-0-lite-260128",
  "seedream-4-5-251128", "seedream-4-0-250828"];
const SEEDANCE = ["dreamina-seedance-2-5-260628",
  "dreamina-seedance-2-5-flash-261115", "dreamina-seedance-2-0-260128",
  "dreamina-seedance-2-0-fast-260128",
  "dreamina-seedance-2-0-mini-260615"];
const TIERS: Record<string, string[]> = {
  "dola-seedream-5-5-261028": ["1K", "1.5K", "2K"],
  "dola-seedream-5-0-flash-260915": ["1K", "1.5K", "2K"],
  "seedream-5-0-lite-260128": ["2K", "3K", "4K"],
  "seedream-4-5-251128": ["2K", "4K"],
  "seedream-4-0-250828": ["1K", "2K", "4K"],
};
const BIG = Number.MAX_SAFE_INTEGER;
const dot = (m: string) => m.includes("5-5") || m.includes("flash");
const kOf = (t: string) => Number(t.slice(0, -1)) * 1024;
const blank = { mime: "image/png", data: "" };

/** The size to send: width x height where the model takes it, else
 * the smallest tier whose long edge holds the picture. */
export function seedreamSize(model: string, w: number, h: number,
  fourK: boolean | undefined): string | Failure {
  const four = Math.min(w, h) >= 2160;
  if (four && !fourK) return refuse("4K is made only when the "
    + "client's brief asks for it in writing");
  if (dot(model) && w * h >= 921_600) return `${w}x${h}`;
  const t = (TIERS[model] ?? []).find((x) => kOf(x) >= Math.max(w, h));
  if (!t) return refuse(`${model} has no size that holds ${w}x${h}`);
  return t;
}

function pictureIn(r: MarketingMediaRequest, sheet: Sheet, n: number) {
  const { width: w, height: h, format } = r.asked;
  if (!w || !h) return refuse(
    "a picture is asked for with its width and height");
  if (format !== "png" && format !== "jpg") return refuse(
    "byteplus pictures come as png or jpeg here");
  const size = seedreamSize(r.model, w, h, r.fourK);
  if (typeof size !== "string") return size;
  return { model: r.model, prompt: sheet.prompt, size,
    references: Array(n).fill(blank), budgetMicros: BIG };
}

export const byteplusSeedream: MediaAdapter = {
  provider: "byteplus", table: BYTEPLUS_PRICES,
  makes: (r) => r.kind === "image" && SEEDREAM.includes(r.model),
  estimate(r, sheet, refs) {
    const i = pictureIn(r, sheet, refs);
    return "ok" in i ? i : estimateSeedream(i);
  },
  async generate(c, r, sheet) {
    const i = pictureIn(r, sheet, 0);
    if ("ok" in i) return i;
    const refs = c.references.filter((x) => x.role !== "mask");
    const e = estimateSeedream({ ...i, references: refs });
    if (!e.ok) return e;
    return makeSeedream(c, { ...i, references: refs,
      budgetMicros: e.estimate });
  },
};

const RATIOS: [string, number][] = [["21:9", 21 / 9], ["16:9", 16 / 9],
  ["4:3", 4 / 3], ["1:1", 1], ["3:4", 3 / 4], ["9:16", 9 / 16]];

function filmIn(r: MarketingMediaRequest, sheet: Sheet,
  pics: { mime: string; data: string; role?: string }[]) {
  const { width: w, height: h, lengthSeconds: len, format } = r.asked;
  if (!w || !h || !len) return refuse(
    "a film is asked for with width, height and length in seconds");
  if (format !== "mp4") return refuse("the film comes as mp4");
  const ratio = RATIOS.find(([, v]) => Math.abs(w / h - v) < 0.01 * v);
  if (!ratio) return refuse("seedance takes the ratios 21:9, 16:9, 4:3, "
    + "1:1, 3:4 and 9:16");
  const m = Math.min(w, h);
  if (m > 2160) return refuse("seedance goes up to 4k");
  if (m > 1080 && !r.fourK) return refuse("4K is made only when the "
    + "client's brief asks for it in writing");
  const resolution = m <= 480 ? "480p" : m <= 720 ? "720p"
    : m <= 1080 ? "1080p" : "4k";
  const first = pics.find((x) => x.role === "first-frame");
  const last = pics.find((x) => x.role === "last-frame");
  const refs = pics.filter((x) => x.role !== "first-frame"
    && x.role !== "last-frame" && x.role !== "mask");
  return { model: r.model, prompt: sheet.prompt, resolution,
    ratio: ratio[0], seconds: Math.ceil(len - 1e-9),
    audio: sheet.sound === true, references: refs,
    ...(first ? { firstFrame: first } : {}),
    ...(last ? { lastFrame: last } : {}),
    ...(sheet.seed === undefined ? {} : { seed: sheet.seed }),
    budgetMicros: BIG };
}

/** The sheet's reference roles with blank pictures, for an estimate. */
const roles = (s: Sheet) => (s.references ?? []).map((x) =>
  ({ ...blank, ...(x.role ? { role: x.role } : {}) }));

export const byteplusSeedance: MediaAdapter = {
  provider: "byteplus", table: BYTEPLUS_PRICES,
  makes: (r) => r.kind === "video" && SEEDANCE.includes(r.model),
  estimate(r, sheet) {
    const i = filmIn(r, sheet, roles(sheet));
    return "ok" in i ? i : estimateSeedance(i);
  },
  async generate(c, r, sheet) {
    const i = filmIn(r, sheet, c.references);
    if ("ok" in i) return i;
    const e = estimateSeedance(i);
    if (!e.ok) return e;
    return makeSeedance(c, { ...i, budgetMicros: e.estimate });
  },
};
