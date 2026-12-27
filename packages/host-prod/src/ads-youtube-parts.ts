// The YouTube ad's own fields: the client's film, logo, website and
// approved words, as the service's page for it names them
// (docs.zernio.com/v2/ads/create-ad-account-youtube-ad, read
// 2026-12-25). A Demand Gen campaign on YouTube only. It bids for clicks
// (there is no bidding for views), so it serves the visits goal alone.
import {
  ADS_NAME_CAPS, adsYoutubeId, type MarketingAdsForm,
} from "@payroll/contract";
import type { AdsCreative, AdsPlatformPlan }
  from "@payroll/marketing-worker-service";
import type { ZernioPortDeps } from "./ads-zernio-port";
import type { Parts } from "./ads-zernio-parts";
import { CAP } from "./ads-zernio-words";

export async function youtubeParts(d: ZernioPortDeps, client: string,
  form: MarketingAdsForm, c: AdsCreative, line: AdsPlatformPlan):
Promise<Parts> {
  if (form.goal !== "visits") {
    return { mend: "goal" as const, why: `an ad for the goal `
      + `"${form.goal}" cannot be made on youtube` };
  }
  // the film is the approved ad's own, never a later form's
  const film = adsYoutubeId(c.film ?? "");
  const site = form.accounts?.["youtube-site"];
  if (!film) return { mend: "media" as const,
    why: "the approved ad names no YouTube film" };
  if (!site) return { mend: "site" as const,
    why: "there is no website address to send people to" };
  if (!line.bid) return { mend: "other" as const,
    why: "the ads specialist has not set the click cap" };
  const file = c.media?.kind === "image" ? c.media.file : undefined;
  if (!file || !await d.address(client, file, c.print)) {
    return { mend: "media" as const,
      why: "youtube needs your square logo and none is stored" };
  }
  const { name } = await d.business(client);
  if ([...name].length > ADS_NAME_CAPS.youtube!) {
    return { mend: "long" as const,
      why: "your business name is too long to be shown on the ad" };
  }
  const en = form.languages.includes("english");
  const ar = form.languages.some((l) => l !== "english");
  const words = [...(en ? [c.text.en] : []), ...(ar ? [c.text.ar] : [])];
  if (words.some((w) => [...w].length > CAP.youtube!)) {
    return { mend: "long" as const,
      why: "the words are too long for youtube" };
  }
  return { file, parts: { youtubeVideoId: film, linkUrl: site,
    businessName: name, headlines: [name], longHeadlines: words,
    descriptions: words, bidStrategy: "LOWEST_COST_WITH_BID_CAP",
    bidAmount: line.bid.aed,
    languages: [...(en ? ["en"] : []), ...(ar ? ["ar"] : [])] } };
}
