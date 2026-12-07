// The picture export's own types. A picture is exported from a signed
// design deliverable's master through each platform's delivery
// profile; the plan says which ratios the piece was designed for.
import type { CheckResult, DeliveryProfile } from
  "@payroll/marketing-delivery-profiles";

/** A ratio as the plan writes it: `4:5`, `1:1`, `9:16`, `1.91:1`. */
export type RatioText = string;

/** The master: lossless (a PNG), and the ratio it was made at. */
export type PictureMaster = { file: string; ratio: RatioText };

/** What the host's studio does for the export: renders the piece's
 * composition again on a canvas of this ratio and size, lossless (a
 * PNG), and says the file. It is asked only for a ratio the plan
 * designed. */
export type PictureRender = (q: { ratio: RatioText; width: number;
  height: number }) => Promise<{ ok: true; file: string }
  | { ok: false; message: string }>;

/** One picture of the piece: its master and how to render it again. */
export type PictureSource = { master: PictureMaster;
  render?: PictureRender };

/** What the colour check compares, and the bounds it holds to. */
export type BrandColour = { name: string; hex: string };
export type PictureBounds = {
  /** CIE76 colour difference allowed on a brand colour's pixels. */
  colourDeltaE: number;
  /** Least share of the edge strength (text, lines) kept. */
  edgeKept: number;
  /** Largest mean luminance error (0..255) on the edge pixels. */
  edgeError: number;
};

export type PictureRequest = {
  /** The ratios the production plan designed the piece for. */
  designedRatios: RatioText[];
  /** The pictures of the piece, in order: one, or a carousel's. */
  pictures: PictureSource[];
  /** The delivery profiles chosen: one for each platform placement. */
  profiles: string[];
  brandColours: BrandColour[];
  /** A folder to work and write in. */
  out: string;
  bounds?: Partial<PictureBounds>;
};

/** How a file was encoded, and where the figures come from. */
export type EncodingFacts = {
  format: "jpg" | "png"; quality: number; chroma: "4:2:0" | "4:4:4";
  /** `judgement`: the platform's pages say nothing of it. */
  status: "published" | "judgement"; basis: string;
};

export type ColourCheck = {
  ok: boolean; maxDeltaE: number; edgeKept: number; edgeError: number;
  brand: { name: string; pixels: number; deltaE: number }[];
  problems: string[];
};

/** One file written for one placement (and one slide). */
export type PictureFile = {
  profile: string; slide: number; file: string;
  ratio: RatioText; width: number; height: number; bytes: number;
  from: "master" | "re-rendered"; encoding: EncodingFacts;
  checked: CheckResult; colour: ColourCheck;
};

export type PictureRefusal = { profile?: string; slide?: number;
  why: string };

export type PictureAnswer =
  | { ok: true; files: PictureFile[] }
  | { ok: false; refusals: PictureRefusal[]; files: PictureFile[] };

export type Profile = DeliveryProfile;
