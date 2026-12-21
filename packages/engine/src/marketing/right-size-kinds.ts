// The right size of a piece by where it will show (LEDGER 4i): each
// destination is a platform and a kind of output, and each has a
// ceiling its platform states, or none. The piece is made at the
// smallest size that serves every destination's stated ceiling, never
// above the size asked. A destination with no stated ceiling keeps the
// asked size, and the answer says so: no cap is invented.
import {
  marketingCeilingOf, marketingCeilingStated,
  type MarketingOutputCeiling, type MarketingOutputKind,
  type MarketingStatedCeiling,
} from "@payroll/contract";

/** A place a piece will show: a connector and a kind of output. */
export type MarketingKindDestination = {
  platform: string; kind: MarketingOutputKind;
};

/** What is asked: the size, rate and weight a job would make. */
export type MarketingAskedSize = {
  width?: number; height?: number; fps?: number; bitrate?: number;
};

/** What each destination did to the answer. */
export type MarketingCeilingUse = MarketingKindDestination & {
  /** `stated`: a ceiling held the size; `none`: the asked size stands
   * for it. */
  use: "stated" | "none";
  note: string;
  source?: string; read?: string;
};

type Ceilings = (platform: string, kind: MarketingOutputKind) =>
  MarketingOutputCeiling | undefined;

const turned = (c: MarketingStatedCeiling, a: MarketingAskedSize) => {
  const { width: w, height: h } = c;
  const portrait = (a.height ?? 0) > (a.width ?? 0);
  if (w === undefined || h === undefined) return { w, h };
  const [long, short] = [Math.max(w, h), Math.min(w, h)];
  return portrait ? { w: short, h: long } : { w: long, h: short };
};

/** The scale (0 to 1) one stated ceiling holds the asked size to. */
function scaleFor(c: MarketingStatedCeiling, a: MarketingAskedSize) {
  const { w, h } = turned(c, a);
  const f = [
    w !== undefined && a.width ? w / a.width : 1,
    h !== undefined && a.height ? h / a.height : 1,
  ];
  return Math.min(1, ...f);
}

const even = (n: number, evenly: boolean) =>
  evenly && n > 2 ? n - (n % 2) : n;

function dimensions(asked: MarketingAskedSize, scale: number) {
  const out: MarketingAskedSize = {};
  const evenly = asked.width !== undefined && asked.height !== undefined;
  for (const k of ["width", "height"] as const) {
    const v = asked[k];
    if (v === undefined) continue;
    out[k] = scale >= 1 ? v : Math.max(1,
      even(Math.min(v, Math.floor(v * scale + 1e-9)), evenly));
  }
  return out;
}

/** The highest stated figure among destinations, held to the asked one;
 * the asked one stands if any destination states none. */
function rateOf(key: "fps" | "bitrate", asked: number | undefined,
  stated: readonly (MarketingStatedCeiling | null)[]) {
  if (asked === undefined) return undefined;
  const figures = stated.map((c) => c?.[key]);
  if (figures.some((f) => f === undefined)) return asked;
  return Math.min(asked, Math.max(...(figures as number[])));
}

function note(c: MarketingStatedCeiling): string {
  const parts = [c.width !== undefined ? `${c.width} wide` : "",
    c.height !== undefined ? `${c.height} high` : "",
    c.fps !== undefined ? `${c.fps} fps` : "",
    c.bitrate !== undefined ? `${c.bitrate} kbps` : ""];
  return `${c.basis} ceiling ${parts.filter(Boolean).join(", ")}`;
}

/** The smallest size that serves every destination, never above the
 * asked size, with what each destination's ceiling did. With no
 * destination the asked size stands: nothing is known to cut it by. */
export function marketingSizeForDestinations(input: {
  asked: MarketingAskedSize;
  destinations: readonly MarketingKindDestination[];
  ceilings?: Ceilings;
}): { size: MarketingAskedSize; uses: MarketingCeilingUse[] } {
  const find = input.ceilings ?? marketingCeilingOf;
  const uses: MarketingCeilingUse[] = [];
  const stated: (MarketingStatedCeiling | null)[] = [];
  for (const d of input.destinations) {
    const c = find(d.platform, d.kind);
    if (c && marketingCeilingStated(c)) {
      stated.push(c);
      uses.push({ ...d, use: "stated", note: note(c), source: c.source,
        read: c.read });
      continue;
    }
    stated.push(null);
    uses.push({ ...d, use: "none", note: "no stated ceiling",
      ...(c && !marketingCeilingStated(c)
        ? { source: c.page, read: c.read } : {}) });
  }
  const scale = input.destinations.length === 0 ? 1 : Math.max(
    ...stated.map((c) => (c ? scaleFor(c, input.asked) : 1)));
  const size = dimensions(input.asked, scale);
  const fps = rateOf("fps", input.asked.fps, stated);
  const bitrate = rateOf("bitrate", input.asked.bitrate, stated);
  return { size: { ...size, ...(fps !== undefined ? { fps } : {}),
    ...(bitrate !== undefined ? { bitrate } : {}) }, uses };
}
