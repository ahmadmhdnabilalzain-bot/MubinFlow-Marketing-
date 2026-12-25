// Fonts are fetched at run time into a git-ignored cache from their
// open sources. None is committed. Each licence is recorded beside it.
import { existsSync, mkdirSync, readFileSync, renameSync,
  writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const CACHE_DIR = join(
  dirname(fileURLToPath(import.meta.url)), "..", ".cache");

const NOTO = "https://raw.githubusercontent.com/notofonts";
const FONTS = `${NOTO}/notofonts.github.io/main/fonts`;

export type FontSource = {
  id: string; family: string; weight: number;
  script: "latin" | "arabic"; style: string;
  url: string; licenceUrl: string; licence: "OFL-1.1";
};

function noto(id: string, family: string, dir: string, file: string,
  script: "latin" | "arabic", style: string, repo: string): FontSource {
  return {
    id, family, weight: 700, script, style,
    url: `${FONTS}/${dir}/hinted/ttf/${file}`,
    licenceUrl: `${NOTO}/${repo}/main/OFL.txt`, licence: "OFL-1.1",
  };
}

export const SOURCES: FontSource[] = [
  noto("noto-sans-bold", "Noto Sans", "NotoSans",
    "NotoSans-Bold.ttf", "latin", "humanist sans", "latin-greek-cyrillic"),
  noto("noto-sans-arabic-bold", "Noto Sans Arabic", "NotoSansArabic",
    "NotoSansArabic-Bold.ttf", "arabic", "naskh-based sans", "arabic"),
  noto("noto-kufi-arabic-bold", "Noto Kufi Arabic", "NotoKufiArabic",
    "NotoKufiArabic-Bold.ttf", "arabic", "kufi", "arabic"),
  noto("noto-naskh-arabic-bold", "Noto Naskh Arabic", "NotoNaskhArabic",
    "NotoNaskhArabic-Bold.ttf", "arabic", "naskh", "arabic"),
];

export function source(id: string): FontSource {
  const s = SOURCES.find((x) => x.id === id);
  if (!s) throw new Error(`font ${id} is not a known source`);
  return s;
}

export function fontPath(id: string): string {
  return join(CACHE_DIR, "fonts", `${id}.ttf`);
}

/** A busy server (429, 5xx) or a lost line is asked again, three times in
 * all; anything else fails at once. */
export async function download(url: string, waitMs = 1000): Promise<Buffer> {
  for (let left = 2; ; left -= 1) {
    let why: string;
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(30_000) });
      if (res.ok) return Buffer.from(await res.arrayBuffer());
      why = String(res.status);
      if (res.status !== 429 && res.status < 500) left = 0;
    } catch (e) {
      why = e instanceof Error ? e.message : String(e);
    }
    if (left <= 0) throw new Error(`fetch ${url}: ${why}`);
    await new Promise((done) => setTimeout(done, waitMs * (3 - left)));
  }
}

/** A cache file appears whole or not at all: a process running beside
 * this one reads any file that exists. */
export function writeWhole(file: string, data: Buffer | string): void {
  const part = `${file}.${process.pid}.part`;
  writeFileSync(part, data);
  renameSync(part, file);
}

function recordLicence(s: FontSource, text: string): void {
  const file = join(CACHE_DIR, "licences.json");
  const all = existsSync(file)
    ? JSON.parse(readFileSync(file, "utf8")) : {};
  all[s.id] = { family: s.family, licence: s.licence,
    fontUrl: s.url, licenceUrl: s.licenceUrl,
    licenceText: text, fetchedOn: new Date().toISOString() };
  writeWhole(file, JSON.stringify(all, null, 2));
}

/** Fetch a font once; later calls read the cache. */
export async function ensureFont(id: string): Promise<Buffer> {
  const s = source(id);
  const path = fontPath(id);
  if (existsSync(path)) return readFileSync(path);
  mkdirSync(dirname(path), { recursive: true });
  const [font, licence] = await Promise.all(
    [download(s.url), download(s.licenceUrl)]);
  writeWhole(path, font);
  recordLicence(s, licence.toString("utf8"));
  return font;
}
