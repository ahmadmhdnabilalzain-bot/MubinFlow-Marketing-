// What each platform's ad needs beyond the words, or why it cannot be
// had. Every field sent is one that Zernio's own page for the network
// names (docs.zernio.com/platforms/snapchat-ads/create-ads,
// /linkedin-ads/create-ads, /reddit-ads/create-ads and
// /v2/ads/create-ad-account-ad, read 2026-12-25).
import type {
  AdsCreative, AdsMend, AdsPlatform,
} from "@payroll/marketing-worker-service";
import type { MarketingAdsForm } from "@payroll/contract";
import { apart, bodyOf, CAP } from "./ads-zernio-words";
import type { ZernioPortDeps } from "./ads-zernio-port";

const GOALS = { followers: "engagement", awareness: "awareness",
  visits: "traffic" } as Record<string, string>;

type Need = "image or film" | "film" | "image" | "";
/** The client's own file each platform's ad is made with. A Reddit
 * film needs a thumbnail, which we do not hold: pictures only. */
const NEEDS: Partial<Record<AdsPlatform, Need>> = { meta: "image or film",
  tiktok: "film", snapchat: "image or film", linkedin: "image or film",
  reddit: "image" };
/** The longest business name each takes. Snapchat's is its page's; the
 * other figure is ours. */
const NAME_CAP: Partial<Record<AdsPlatform, number>> = { snapchat: 32 };
/** A platform that shows these words and no others: their length is
 * checked even when one language is sent. */
const ALWAYS_CAPPED: AdsPlatform[] = ["x", "snapchat", "reddit"];

/** The goal asked of the service and what it needs, or nothing: a goal
 * is never turned into another. Leads need the client's instant form;
 * Reddit has no engagement goal, so no follower ad is made there. */
function goalOf(form: MarketingAdsForm, platform: AdsPlatform) {
  const lead = form.goal === "enquiries" || form.goal === "bookings";
  const to = form.destination;
  if (lead) return platform === "meta" && to?.kind === "instant-form"
    ? { goal: "lead_generation", leadGenFormId: to.formId } : undefined;
  const goal = GOALS[form.goal];
  if (platform === "reddit" && goal === "engagement") return undefined;
  return goal ? { goal } : undefined;
}

/** Snapchat shows a full screen: 9 by 16, and a picture of 5 MB at
 * most (docs.zernio.com/platforms/snapchat-ads/create-ads). */
export async function snapUnfit(d: Pick<ZernioPortDeps, "shape">,
  client: string,
  media: NonNullable<AdsCreative["media"]>): Promise<string | undefined> {
  const s = await d.shape?.(client, media.file);
  if (!s) return "the shape of your file could not be read";
  if (Math.abs(s.width / s.height - 9 / 16) > 0.01) {
    return `Snapchat needs a tall 9:16 file and yours is ${s.width} by `
      + `${s.height}`;
  }
  return media.kind === "image" && s.bytes > 5 * 1024 * 1024
    ? "Snapchat takes a picture of 5 MB at most" : undefined;
}

export type Parts = { why: string; mend: AdsMend; parts?: never;
  file?: never; video?: never; second?: never }
  | { why?: never; mend?: never; parts: object; file?: string;
    video?: boolean; second?: string };

/** The network's own fields, over the words of one ad. Snapchat shows
 * no body text, so its words are the headline; Reddit's title is the
 * line a reader sees. Reddit's comments stay off: we have no door to
 * answer them. */
function fieldsOf(x: AdsPlatform, form: MarketingAdsForm, words: string,
  name: string, site: string | undefined, id: string | undefined) {
  const link = site ? { linkUrl: site } : {};
  if (x === "snapchat") {
    // awareness needs no link, and without one there is no button
    return { headline: words, businessName: name,
      ...(form.goal === "awareness" ? {} : link),
      ...(id ? { identityId: id } : {}) };
  }
  if (x === "reddit") {
    return { headline: words.replace(/\s*\n\s*/g, " "), ...link,
      callToAction: "CONTACT_US", allowComments: false };
  }
  if (x === "linkedin") {
    return { body: words, headline: name, ...link,
      ...(site ? { callToAction: "SEE_MORE" } : {}),
      ...(id ? { organizationId: id } : {}) };
  }
  return { body: words, ...(x === "x" ? {} : { headline: name }), ...link,
    ...(x === "meta"
      ? { callToAction: "CONTACT_US" } : {}) };
}

export async function partsOf(d: ZernioPortDeps, client: string,
  order: string, form: MarketingAdsForm, c: AdsCreative): Promise<Parts> {
  const b = await d.business(client), x = c.platform;
  const made = goalOf(form, x);
  if (!made) return { mend: "goal" as const, why: `an ad for the goal `
    + `"${form.goal}" cannot be made on ${x}` };
  const need = NEEDS[x] ?? "";
  const fits = c.media && (need !== "film" || c.media.kind === "video")
    && (need !== "image" || c.media.kind === "image");
  if (need && !fits) return { mend: "media" as const,
    why: `${x} needs your own ${need} and none is stored` };
  const unfit = x === "snapchat" && await snapUnfit(d, client, c.media!);
  if (unfit) return { mend: "media" as const, why: unfit };
  // every goal but awareness sends people to the site, and Meta's and
  // Reddit's picture ads always link to it
  if (!b.site && (made.goal === "traffic" || x === "meta" || x === "reddit"
    || (x === "snapchat" && made.goal === "engagement"))) {
    return { mend: "site" as const,
      why: "there is no website address to send people to" };
  }
  if (need && !await d.address(client, c.media!.file)) {
    return { mend: "other" as const, why: "the picture could not be "
      + "shared" };
  }
  const each = apart(c, form);
  const body = each ? c.text.en : bodyOf(c, form);
  const second = each ? c.text.ar : undefined;
  if (x !== "x" && x !== "reddit" && b.name.length > (NAME_CAP[x] ?? 255)) {
    return { mend: "long" as const,
      why: "your business name is too long to be shown on the ad" };
  }
  const two = !!(c.text.en && c.text.ar);
  if ((ALWAYS_CAPPED.includes(x) || two) && [body, second ?? ""].some((t) =>
    [...t].length > (CAP[x] ?? Infinity))) {
    return { mend: "long" as const, why: `the words are too long for ${x}` };
  }
  const id = await d.identity?.(client, order, x);
  return { ...(second ? { second } : {}),
    parts: { ...made, ...fieldsOf(x, form, body, b.name, b.site, id) },
    // the file's own name stands in what is remembered: its address is
    // new at every call
    ...(need ? { file: c.media!.file,
      video: x !== "tiktok" && c.media!.kind === "video" } : {}) };
}
