// The picture or film each paid platform needs. We write the ads; the
// files are the client's own. One table says what each platform takes,
// with the page it was read from: the upload, the till and the maker of
// the ads all judge a file by it. X and Google Search need none.

const MB = 1024 * 1024;
const page = (p: string) => `docs.zernio.com/platforms/${p}`;

/** A stored file as measured. */
export type AdsFile = { type: string; width: number; height: number;
  bytes: number; seconds?: number;
  /** The file is the client's logo, not a picture for an ad. */
  logo?: boolean };

/** The name endings an ad file may have. */
export const ADS_MEDIA_TYPES: readonly string[] =
  ["jpg", "jpeg", "png", "mp4", "mov"];

type Film = { types?: readonly string[]; maxBytes: number;
  minSeconds?: number; maxSeconds?: number; minSide?: number };
export type AdsMediaRule = { name: string; image?: { maxBytes: number };
  video?: Film; tall?: boolean; needs: string; source: string;
  /** Takes the client's logo only: square, this many pixels or more. */
  logo?: number };

export const ADS_MEDIA: Readonly<Record<string, AdsMediaRule>> = {
  meta: { name: "Meta", image: { maxBytes: 30 * MB },
    video: { maxBytes: 4096 * MB },
    needs: "a picture (JPEG or PNG, at most 30 MB) or a film",
    source: page("meta-ads/create-ads") },
  tiktok: { name: "TikTok", tall: true, video: { maxBytes: 500 * MB,
    minSeconds: 5, maxSeconds: 60, minSide: 720 },
    needs: "an upright 9:16 film of 5 to 60 seconds, 720p or better, "
      + "at most 500 MB",
    source: page("tiktok-ads/create-ads") },
  snapchat: { name: "Snapchat", tall: true, image: { maxBytes: 5 * MB },
    video: { maxBytes: 1024 * MB },
    needs: "an upright 9:16 picture (at most 5 MB) or film (at most 1 GB)",
    source: page("snapchat-ads/create-ads") },
  linkedin: { name: "LinkedIn", image: { maxBytes: 5 * MB },
    video: { types: ["mp4"], maxBytes: 500 * MB, minSeconds: 3,
      maxSeconds: 1800 },
    needs: "a picture (JPEG or PNG, at most 5 MB) or an MP4 film of 3 "
      + "seconds to 30 minutes, at most 500 MB",
    source: page("linkedin-ads/create-ads") },
  youtube: { name: "YouTube", image: { maxBytes: 5 * MB }, logo: 128,
    needs: "your logo, square (1:1), 128 pixels or more (JPEG or PNG, "
      + "at most 5 MB)",
    source: page("google-ads/demand-gen") },
  // a Reddit film needs a thumbnail, which we do not hold
  reddit: { name: "Reddit", image: { maxBytes: Infinity },
    needs: "a picture (JPEG or PNG)",
    source: page("reddit-ads/create-ads") },
};

export const adsFileKind = (type: string): "image" | "video" =>
  type === "mp4" || type === "mov" ? "video" : "image";

const size = (n: number) => n >= 1024 * MB ? `${n / 1024 / MB} GB`
  : `${n / MB} MB`;

/** Why a platform would not take this file; undefined when it would. */
export function adsFileUnfit(platform: string, f: AdsFile):
string | undefined {
  const r = ADS_MEDIA[platform];
  if (!r) return undefined;
  const kind = adsFileKind(f.type), want = r[kind];
  if (!!r.logo !== !!f.logo) return `${r.name} needs ${r.needs}`;
  if (!want) {
    return `${r.name} takes no ${kind === "image" ? "picture" : "film"}: `
      + `it needs ${r.needs}`;
  }
  if (r.logo && (f.width !== f.height || f.width < r.logo)) {
    return `${r.name} needs a square logo of ${r.logo} pixels or more`;
  }
  if (r.tall && Math.abs(f.width / f.height - 9 / 16) > 0.01) {
    return `${r.name} needs an upright 9:16 file and yours is ${f.width} `
      + `by ${f.height}`;
  }
  if (f.bytes > want.maxBytes) {
    return `${r.name} takes a file of ${size(want.maxBytes)} at most`;
  }
  return kind === "video" ? filmUnfit(r, f) : undefined;
}

function filmUnfit(r: AdsMediaRule, f: AdsFile): string | undefined {
  const v = r.video!, s = f.seconds ?? 0;
  if (v.types && !v.types.includes(f.type)) {
    return `${r.name} takes an MP4 film, not ${f.type.toUpperCase()}`;
  }
  if (v.minSeconds && (s < v.minSeconds || s > v.maxSeconds!)) {
    return `${r.name} takes a film of ${v.minSeconds} to `
      + `${v.maxSeconds} seconds`;
  }
  return v.minSide && Math.min(f.width, f.height) < v.minSide
    ? `${r.name} needs a film of ${v.minSide}p or better` : undefined;
}

/** Before payment: every ticked platform that needs a file has one. */
export function adsMediaRefusal(platforms: readonly string[],
  files: readonly AdsFile[]): string | undefined {
  const lack = platforms.filter((p) => ADS_MEDIA[p]
    && !files.some((f) => !adsFileUnfit(p, f)));
  if (lack.length === 0) return undefined;
  return "Add your own file on your ads form, or untick the platform. "
    + lack.map((p) => `${ADS_MEDIA[p]!.name} needs ${ADS_MEDIA[p]!.needs}`)
      .join(". ");
}

/** The same, as the first chat says it. */
export const adsMediaNote = () => "We write the ads. The pictures or "
  + "films are the client's: they add them on the paid ads form. "
  + Object.values(ADS_MEDIA).map((r) => `${r.name}: ${r.needs}`).join("; ")
  + ". X and Google Search need none.";
