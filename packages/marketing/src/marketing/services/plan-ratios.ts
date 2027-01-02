// A picture's production plan names the ratios it is designed for;
// the calendar's slot names the platform. When the plan goes to
// review, a slot whose platform needs a ratio the plan lacks is
// refused with the reason: the picture is never cropped or stretched
// to a shape nobody designed.
import { PROFILES, shapeFor } from "@payroll/marketing-delivery-profiles";
import { marketingRefuse, type MarketingStoreOps } from "../ports";
import type { MarketingArtifactSubmitInput } from "@payroll/contract";
import type { MarketingToolEnv } from "./toolhost-types";
import { marketingKeptAll } from "./talks-read";
import {
  marketingAwaitedFiles, marketingClientFiles, marketingFileMet,
} from "./awaited-files";

/** The placement a kind of post takes a picture at. */
const USE: Record<string, string> = { static: "feed",
  carousel: "carousel", "story-set": "story" };

type Slot = { platform: string; contentType: string; made?: string };
type Rows = { id?: string; platform?: string; contentType?: string;
  made?: string }[];
type Cal = { postSlots?: Rows; postContent?: Rows };

const keyOf = (id: string) => id.replace(/_/g, "-");

/** The platform and kind of the slot `key` in a calendar's body. */
export function marketingSlotOf(body: unknown, key: string): Slot | null {
  const b = body as Cal | null;
  const slot = b?.postSlots?.find((r) => keyOf(r.id ?? "") === key);
  const kind = b?.postContent?.find((r) => r.id === slot?.id);
  return slot?.platform && kind?.contentType
    ? { platform: slot.platform, contentType: kind.contentType,
      ...(kind.made ? { made: kind.made } : {}) } : null;
}

/** Why the plan's ratios do not serve the slot, or null. */
export function marketingPlanRatioGap(ratios: readonly string[],
  slot: Slot): string | null {
  const use = USE[slot.contentType];
  const asked = PROFILES.filter((p) => p.platform === slot.platform
    && p.kind === "image" && p.use === use && !p.paid);
  const why = asked.map((p) => shapeFor(p, [...ratios]))
    .filter((s): s is string => typeof s === "string");
  return why[0] ?? null;
}

/** What a still slot's plan says against its source, or null: studio
 * work buys nothing, and a client's own file is named. */
function sourceGap(body: Body, slot: Slot) {
  if (!USE[slot.contentType]) return null;
  const routes = body.routes ?? [];
  // only a slot that says "generated" may be: silence is studio work
  if (slot.made !== "generated"
    && (routes.some((r) => r.route === "generated")
      || (body.steps?.pieceEstimate ?? 0) > 0)) {
    return (slot.made === "studio"
      ? "the calendar says this still is studio work"
      : "the calendar does not say this still is to be generated")
      + ": it buys nothing and asks for no generation; its source is our "
      + "designer's design or the client's own file";
  }
  return routes.some((r) => r.route === "supplied-by-client" && !r.file)
    ? "name the client's file in the route's `file`, as they are to send "
      + "it" : null;
}

/** Why a still slot's plan cannot be finished, or null: its files are
 * pictures, so the plan is a picture's and names their ratios. */
function stillGap(piece: NonNullable<Body["piece"]>, slot: Slot) {
  if (piece.kind === "picture") {
    return marketingPlanRatioGap(piece.ratios ?? [], slot);
  }
  const takes = USE[slot.contentType]
    ? marketingPlanRatioGap([], slot) : null;
  return takes && `a ${slot.contentType} post is finished as pictures: `
    + `say piece.kind "picture" and name piece.ratios (${takes})`;
}

type Body = { piece?: { kind?: string; ratios?: string[] };
  routes?: { route?: string; file?: string; missing?: string }[];
  steps?: { pieceEstimate?: number } };

/** Files came since this piece's plan asked: its next version names
 * the one that is the file, or says what is still missing. */
async function unreadGap(env: MarketingToolEnv, tx: MarketingStoreOps,
  body: Body, key: string) {
  const asked = (await marketingAwaitedFiles(tx, env.run.client)).files
    .filter((f) => f.key === key && f.unread > 0);
  if (asked.length === 0) return null;
  const have = await marketingClientFiles(tx, env.run.client);
  const open = (body.routes ?? []).find((r) => r.route
    === "supplied-by-client" && !r.missing && !marketingFileMet(r, have));
  return open ? "the client has sent files since this was asked: name the "
    + "one that is this piece in the route's `file`, or say in its "
    + "`missing`, in words for the client, what is still needed" : null;
}

/** Refuses a still slot's plan that goes to review without a picture's
 * layout for the ratio its platform needs. Other documents pass. */
export async function marketingPlanRatioCheck(env: MarketingToolEnv,
  tx: MarketingStoreOps, i: MarketingArtifactSubmitInput) {
  if (i.document.envelope.artifact !== "production-plan"
    || i.as !== "for-review") return null;
  const body = i.document.body as Body;
  const piece = body.piece;
  const key = env.run.step.key ?? env.run.task.key;
  if (piece === undefined || key === undefined) return null;
  const l = await marketingKeptAll(tx, env.run.client, "document", (d) =>
    d.envelope.artifact === "content-calendar"
    && d.envelope.status === "released");
  if (l.is === "unread") return marketingRefuse("not-ready", l.why);
  for (const r of l.records) {
    const slot = marketingSlotOf(r.record.body, key);
    const gap = slot && (stillGap(piece, slot) ?? sourceGap(body, slot)
      ?? await unreadGap(env, tx, body, key));
    if (gap) return marketingRefuse("not-ready", `the slot's platform `
      + `${slot.platform}: ${gap}`);
  }
  return null;
}
