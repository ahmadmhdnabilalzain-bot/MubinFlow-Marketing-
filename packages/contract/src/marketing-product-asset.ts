// An approved piece of media: the master kept for a while, a light
// preview while it is in the client's library, and a file per place.
import { z } from "zod";
import { Id, IsoDate, Timestamp } from "./primitives";
import { MarketingAgentId } from "./marketing-org";
import {
  MarketingClientId,
  MarketingFileRef,
  MarketingMediaKind,
  MarketingPlatformId,
  marketingData,
} from "./marketing-product-ids";
import {
  MarketingOutputProfile,
  marketingProfileExcess,
} from "./marketing-product-media-profile";

/** Where an asset stands. */
export const MarketingAssetState = z.enum([
  "approved", "scheduled", "published", "withdrawn",
]);

const Destination = z.strictObject({
  platform: MarketingPlatformId,
  file: MarketingFileRef,
  profile: MarketingOutputProfile,
  platformPostId: marketingData(200).optional(),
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
  preview?: unknown;
  signOff?: unknown;
  destinations: z.infer<typeof Destination>[];
};
type Ctx = z.RefinementCtx;
const fail = (ctx: Ctx, path: (string | number)[], message: string) =>
  ctx.addIssue({ code: "custom", path, message });

function checkLibrary(a: Asset, ctx: Ctx) {
  const live = a.state === "approved" || a.state === "scheduled";
  if (a.inLibrary !== live) {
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
  if (!a.master && !a.masterDeletedOn) {
    fail(ctx, ["master"], "an asset has a master while it is kept");
  }
}

function checkPlaces(a: Asset, ctx: Ctx) {
  a.destinations.forEach((d, i) => {
    for (const dim of marketingProfileExcess(d.profile, a.masterProfile)) {
      fail(ctx, ["destinations", i, "profile", ...dim.split(".")],
        "a file is never above the master in any dimension");
    }
    if (!!d.platformPostId !== !!d.publishedOn) {
      fail(ctx, ["destinations", i, "publishedOn"],
        "a live post has its id and its date together");
    }
  });
  const sent = a.state === "scheduled" || a.state === "published";
  if (sent && !a.signOff) fail(ctx, ["signOff"], "no sign-off");
  if (sent && a.destinations.length === 0) {
    fail(ctx, ["destinations"], "a scheduled asset has a destination");
  }
  if (a.state === "published") {
    a.destinations.forEach((d, i) => {
      if (!d.platformPostId) fail(ctx, ["destinations", i, "platformPostId"],
        "a published asset names a live post for each destination");
    });
  }
  const last = a.destinations.map((d) => d.publishedOn ?? "").sort().pop();
  if (last && a.masterKeptUntil && a.masterKeptUntil < last) {
    fail(ctx, ["masterKeptUntil"],
      "the master is kept until after the last publication");
  }
}

/** One approved piece of media, its files and its life. */
export const MarketingMediaAsset = z.strictObject({
  id: Id,
  client: MarketingClientId,
  piece: Id,
  kind: MarketingMediaKind,
  master: MarketingFileRef.optional(),
  masterProfile: MarketingOutputProfile,
  masterDeletedOn: IsoDate.optional(),
  masterKeptUntil: IsoDate.optional(),
  destinations: z.array(Destination),
  preview: Preview.optional(),
  state: MarketingAssetState,
  inLibrary: z.boolean(),
  signOff: z.strictObject({ by: MarketingAgentId, at: Timestamp })
    .optional(),
  usedIn: z.array(Id),
  removeBy: z.strictObject({
    date: IsoDate,
    reason: z.enum(["client-left", "platform-retention-rule"]),
  }).optional(),
}).superRefine((a, ctx) => {
  checkLibrary(a, ctx);
  checkPlaces(a, ctx);
});
export type MarketingMediaAsset = z.infer<typeof MarketingMediaAsset>;
