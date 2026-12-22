// An approved piece of media: the master kept for a while, a light
// preview while it is in the client's library, and a file per place.
import { z } from "zod";
import { IsoDate, Timestamp, text } from "./primitives";
import { MarketingId } from "./marketing-id";
import { MarketingJobNumber } from "./marketing-product-job";
import { MarketingAgentId } from "./marketing-org";
import {
  MarketingClientId, MarketingFileRef, MarketingHash, MarketingMediaKind,
  MarketingPlatformId,
} from "./marketing-product-ids";
import {
  MarketingOutputProfile,
  marketingProfileExcess,
} from "./marketing-product-media-profile";
import { boundedData } from "./marketing-product-ids";

/** Where an asset stands. */
export const MarketingAssetState = z.enum([
  "approved", "scheduled", "published", "withdrawn",
]);

const Destination = z.strictObject({
  platform: MarketingPlatformId,
  placement: text(1, 80),
  file: MarketingFileRef,
  profile: MarketingOutputProfile,
  platformPostId: boundedData(200, "id").optional(),
  publishedOn: IsoDate.optional(),
});

/** The light version shown in the app. */
const Preview = z.strictObject({
  file: MarketingFileRef,
  profile: MarketingOutputProfile,
});

type Asset = {
  state: z.infer<typeof MarketingAssetState>;
  inLibrary: boolean;
  master?: string | undefined;
  masterDeletedOn?: string | undefined;
  masterKeptUntil?: string | undefined;
  masterProfile: z.infer<typeof MarketingOutputProfile>;
  preview?: z.infer<typeof Preview> | undefined;
  signOff?: unknown;
  hash?: string | undefined;
  usedIn: string[];
  destinations: z.infer<typeof Destination>[];
};
type Ctx = z.RefinementCtx;
const fail = (ctx: Ctx, path: (string | number)[], message: string) =>
  ctx.addIssue({ code: "custom", path, message });
const live = (d: { platformPostId?: string | undefined }) => !!d.platformPostId;

function checkLibrary(a: Asset, ctx: Ctx) {
  const inLib = a.state === "approved" || a.state === "scheduled";
  if (a.inLibrary !== inLib) {
    fail(ctx, ["inLibrary"],
      "an asset is in the library while approved or scheduled");
  }
  if (a.inLibrary && !a.preview) {
    fail(ctx, ["preview"], "an asset in the library has a preview");
  }
  if (!a.inLibrary && a.preview) {
    fail(ctx, ["preview"], "an asset out of the library has no preview");
  }
  if (!a.inLibrary && !a.masterKeptUntil) {
    fail(ctx, ["masterKeptUntil"], "a master is kept until a date");
  }
}

function checkMaster(a: Asset, ctx: Ctx) {
  if (!a.master && !a.masterDeletedOn) {
    fail(ctx, ["master"], "an asset has a master while it is kept");
  }
  if (a.master && a.masterDeletedOn) {
    fail(ctx, ["masterDeletedOn"], "a master is kept or deleted, not both");
  }
  if (a.inLibrary && a.masterDeletedOn) {
    fail(ctx, ["masterDeletedOn"], "an asset in the library keeps its master");
  }
  if (a.masterDeletedOn && a.masterKeptUntil
    && a.masterDeletedOn < a.masterKeptUntil) {
    fail(ctx, ["masterDeletedOn"], "a master is not deleted before its date");
  }
  if (a.preview) {
    for (const dim of marketingProfileExcess(a.preview.profile,
      a.masterProfile)) {
      fail(ctx, ["preview", "profile", ...dim.split(".")],
        "a preview is never larger than the master");
    }
  }
}

function checkPlaces(a: Asset, ctx: Ctx) {
  const seen = new Set<string>();
  a.destinations.forEach((d, i) => {
    for (const dim of marketingProfileExcess(d.profile, a.masterProfile)) {
      fail(ctx, ["destinations", i, "profile", ...dim.split(".")],
        "a file is never above the master in any dimension");
    }
    if (live(d) !== !!d.publishedOn) {
      fail(ctx, ["destinations", i, "publishedOn"],
        "a live post has its id and its date together");
    }
    const key = `${d.platform}/${d.placement}`;
    if (seen.has(key)) {
      fail(ctx, ["destinations", i, "placement"], "one file for each place");
    }
    seen.add(key);
  });
}

function checkState(a: Asset, ctx: Ctx) {
  const all = a.destinations.length > 0 && a.destinations.every(live);
  const some = a.destinations.some(live);
  if (a.state === "approved" && (some || a.destinations.length === 0)) {
    fail(ctx, ["destinations"],
      "an approved asset has destinations and none live");
  }
  const sent = a.state === "scheduled" || a.state === "published";
  if (sent && !a.signOff) fail(ctx, ["signOff"], "no sign-off");
  if (a.signOff && !a.hash) {
    fail(ctx, ["hash"], "an accepted asset holds the hash of its file");
  }
  if (a.state === "scheduled" && (a.destinations.length === 0 || all)) {
    fail(ctx, ["state"], "scheduled: some destinations wait, none all live");
  }
  if (a.state === "published" && !all) {
    fail(ctx, ["destinations"], "a published asset has every destination live");
  }
  if (a.state === "published" && a.usedIn.length === 0) {
    fail(ctx, ["usedIn"], "a published asset names its posts");
  }
  const last = a.destinations.map((d) => d.publishedOn ?? "").sort().pop();
  if (last && a.masterKeptUntil && a.masterKeptUntil < last) {
    fail(ctx, ["masterKeptUntil"],
      "the master is kept until after the last publication");
  }
}

/** Why an asset is removed. */
export const MarketingRemovalReason = z.enum([
  "published", "retention-ended", "client-left", "platform-retention-rule",
]);
const RemovalReason = MarketingRemovalReason;

/** One approved piece of media, its files and its life. It links to
 * the job whose result was accepted. `hash` is the hash of the full
 * file: required once the asset is signed off, optional before.
 * `removing` records a removal in progress. Key: its id. */
export const MarketingMediaAsset = z.strictObject({
  id: MarketingId,
  client: MarketingClientId,
  /** The folder job this asset belongs to (LEDGER 4ki). */
  jobNumber: MarketingJobNumber.optional(),
  piece: MarketingId,
  job: MarketingId,
  kind: MarketingMediaKind,
  master: MarketingFileRef.optional(),
  hash: MarketingHash.optional(),
  masterProfile: MarketingOutputProfile,
  masterDeletedOn: IsoDate.optional(),
  masterKeptUntil: IsoDate.optional(),
  destinations: z.array(Destination),
  preview: Preview.optional(),
  state: MarketingAssetState,
  inLibrary: z.boolean(),
  signOff: z.strictObject({ by: MarketingAgentId, at: Timestamp })
    .optional(),
  usedIn: z.array(MarketingId),
  removeBy: z.strictObject({
    date: IsoDate,
    reason: RemovalReason,
  }).optional(),
  removing: z.strictObject({
    since: Timestamp,
    reason: RemovalReason,
  }).optional(),
}).superRefine((a, ctx) => {
  checkLibrary(a, ctx);
  checkMaster(a, ctx);
  checkPlaces(a, ctx);
  checkState(a, ctx);
});
export type MarketingMediaAsset = z.infer<typeof MarketingMediaAsset>;
