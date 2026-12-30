// The size a render is made at (LEDGER 4i, 4k): worked out from where
// the piece will show, and the attempt counted by the meter in the same
// transaction that writes the job. The piece's destinations are those
// of its slot in the released content calendar: its platforms, and the
// kind of output its content type makes.
import {
  marketingSlotDestinationsOf, marketingSizeForDestinations,
} from "@payroll/engine/marketing";
import type {
  MarketingJobSizing, MarketingMediaRenderInput, MarketingOutputProfile,
  MarketingRenderMode,
} from "@payroll/contract";
import type { MarketingStoreOps } from "../ports";
import { marketingMeter, type MarketingMeter } from "./meter";
import type { MarketingToolEnv } from "./toolhost-types";
import { marketingKeptAll } from "./talks-read";

/** The destinations of a piece key: from a released calendar's slot. */
export async function marketingPieceDestinations(tx: MarketingStoreOps,
  client: string, key: string) {
  const l = await marketingKeptAll(tx, client, "document", (d) =>
    d.envelope.artifact === "content-calendar"
    && d.envelope.status === "released");
  // the sizes it is for are not known: nothing is rendered
  if (l.is === "unread") throw new Error(l.why);
  for (const r of l.records) {
    const got = marketingSlotDestinationsOf(r.record.body, key);
    if (got.length) return got;
  }
  return [];
}

const FORMAT = { stills: "png", draft: "mp4", final: "mp4",
  model: "glb", frames: "webp" } as const;

/** What a render is made at: the profile written on the job (asked and
 * right size alike: the size made) and how it was worked out. */
export type MarketingRenderSizing = {
  profile: MarketingOutputProfile; sizing?: MarketingJobSizing };

/** The size to make a render at, never above the size asked. A piece
 * with no destination known is made as asked and has no sizing. */
export async function marketingRenderSizing(tx: MarketingStoreOps,
  client: string, i: MarketingMediaRenderInput):
  Promise<MarketingRenderSizing> {
  const format = FORMAT[i.mode as MarketingRenderMode];
  // a model and a frame set have their own fixed sizes
  const destinations = i.mode === "model" || i.mode === "frames" ? []
    : await marketingPieceDestinations(tx, client, i.piece);
  const asked = { ...(i.size?.width ? { width: i.size.width } : {}),
    ...(i.size?.height ? { height: i.size.height } : {}),
    ...(i.size?.frameRate ? { fps: i.size.frameRate } : {}) };
  if (destinations.length === 0) {
    return { profile: { format, ...(i.size ? { width: i.size.width,
      height: i.size.height, ...(i.size.frameRate ? { frameRate:
        i.size.frameRate } : {}) } : {}) } };
  }
  const got = marketingSizeForDestinations({ asked, destinations });
  const s = got.size;
  const profile: MarketingOutputProfile = { format,
    ...(s.width ? { width: s.width } : {}),
    ...(s.height ? { height: s.height } : {}),
    ...(s.fps ? { frameRate: s.fps } : {}) };
  const sizing: MarketingJobSizing = { destinations,
    uses: got.uses.map((u) => ({ platform: u.platform, kind: u.kind,
      use: u.use, note: u.note, ...(u.source ? { source: u.source } : {}),
      ...(u.read ? { read: u.read } : {}) })),
    requested: { ...(i.size?.width ? { width: i.size.width } : {}),
      ...(i.size?.height ? { height: i.size.height } : {}),
      ...(i.size?.frameRate ? { frameRate: i.size.frameRate } : {}) } };
  return { profile, sizing };
}

/** The meter that counts a render's attempt: the host's, or one over
 * the same ports with the ledger's own defaults (two attempts a step,
 * a piece ceiling twice its estimate). It prices nothing here. */
export function marketingRenderMeter(env: MarketingToolEnv):
  Pick<MarketingMeter, "startAttemptIn"> {
  return env.opts.meter ?? marketingMeter(
    { ...env.ports, rates: {} as never },
    async () => ({ attemptsPerStep: 2, pieceCeilingFactor: 2 }) as never);
}
