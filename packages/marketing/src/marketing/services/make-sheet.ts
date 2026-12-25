// The request sheet and the output profile of one asset, built by the
// host from the plan's own settings: what the agent wrote is the plan,
// and the sheet is nothing else. A setting the host does not read is
// left out; nothing is guessed.
import { createHash } from "node:crypto";
import type {
  MarketingGenerationAsset, MarketingOutputProfile,
} from "@payroll/contract";
import type { MakeRoute } from "./make-routes";

const FORMAT = { image: "png", video: "mp4", voice: "mp3", music: "mp3",
  sound: "mp3", model: "glb" } as const;
const JOBS = ["product-alone", "product-in-scene", "people", "food",
  "interior", "character-across-shots", "film-from-still",
  "film-from-words"];
const yes = (v: string | undefined) => v === "yes" || v === "true";

/** The setting of an asset by key. */
export const settingOf = (a: MarketingGenerationAsset, key: string) =>
  a.settings.find((s) => s.key === key)?.value;

/** A seed from a key, for an asset whose plan states none: the same
 * key gives the same seed, a new key another. */
export function marketingMakeSeed(a: MarketingGenerationAsset,
  key: string): number {
  const given = Number(settingOf(a, "seed"));
  if (Number.isInteger(given) && given >= 0 && given <= 4_294_967_295) {
    return given;
  }
  return createHash("sha256").update(`${a.id}:${key}`).digest()
    .readUInt32BE(0);
}

/** The pixels in a `size` setting such as `1080x1920`, if it is one. */
function pixels(size: string | undefined) {
  const m = /^(\d{2,5})\s*[x×]\s*(\d{2,5})$/.exec(size ?? "");
  return m ? { width: Number(m[1]), height: Number(m[2]) } : {};
}

/** What the host asks the adapter to make: the plan's shape, size,
 * seconds and rate, in the form the Media port reads. */
export function marketingMakeProfile(a: MarketingGenerationAsset,
  r: MakeRoute): MarketingOutputProfile {
  const sec = Number(settingOf(a, "seconds"));
  const rate = Number(settingOf(a, "frame-rate"));
  return { format: FORMAT[r.makes], ...pixels(settingOf(a, "size")),
    ...(sec > 0 ? { lengthSeconds: sec } : {}),
    ...(rate > 0 && r.makes === "video" ? { frameRate: rate } : {}) };
}

/** How a picture is asked (the owner: top quality): a site picture is
 * thought about at length, any other at the maker's own level; a
 * cut-out is ordered by the plan's `background` setting. */
export const marketingPictureAsk = (a: MarketingGenerationAsset) => ({
  thinking: settingOf(a, "need") === "site-imagery"
    ? "high" as const : "medium" as const,
  ...(settingOf(a, "background") === "transparent"
    ? { background: "transparent" as const } : {}),
});

/** The request sheet, version 1, as the media package reads it. */
export function marketingMakeSheet(a: MarketingGenerationAsset,
  r: MakeRoute, prompt: string, references: { file: string; role?: string }[],
  seed: number, website = false) {
  const v = settingOf(a, "voice");
  const need = settingOf(a, "need") ?? "";
  return { sheet: 1, kind: r.makes, purpose: "finished", prompt,
    ...(website || need === "site-imagery" ? { service: "website" } : {}),
    ...(references.length ? { references } : {}),
    ...(r.makes === "voice" && v ? { voice: { id: v, language:
      settingOf(a, "language") === "ar" ? "ar" : "en",
    ...(settingOf(a, "form") ? { form: settingOf(a, "form") } : {}) } }
      : {}),
    ...(yes(settingOf(a, "instrumental")) ? { instrumental: true } : {}),
    ...(yes(settingOf(a, "loop")) ? { loop: true } : {}),
    ...(yes(settingOf(a, "sound")) ? { sound: true } : {}),
    ...(JOBS.includes(need) ? { job: need } : {}), seed };
}
