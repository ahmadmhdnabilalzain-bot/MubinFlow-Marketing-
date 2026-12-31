// What a client must have, or answer, before we can start an ad on a
// platform: a client never pays for what we cannot start. One table,
// read by the form, the till, the writer's record and the first chat.

/** The most days one plan is spread over. */
export const ADS_PLAN_DAYS = 30;

const page = (p: string) => `docs.zernio.com/platforms/${p}`;

/** The least a day each takes, in dirhams, where the platform states
 * one. It is never under the minimum the plan's forecast holds a
 * platform at. Snapchat asks 5 in the ad account's currency and
 * LinkedIn 10 US dollars (their pages, read 2026-12-25); TikTok's is
 * the 50 US dollar campaign floor (ads specialist's source S9136).
 * Meta's developer reference states 0.50 US dollars for an ad billed
 * by impressions, as ours are (read 2026-12-25). 3.6725 dirhams a
 * dollar, rounded up.
 * Not stated, so not in the table: Google (we make Search campaigns
 * only; its help pages give no minimum, read 2026-12-25). Not seen:
 * X and Reddit (their help pages refused to be read, 2026-12-25). */
export const ADS_MINIMUMS: Readonly<Record<string,
  { aed: number; source: string }>> = {
  // YouTube is bought as a Demand Gen campaign: USD 5 a day
  youtube: { aed: 19, source:
    "https://support.google.com/google-ads/answer/13695777" },
  meta: { aed: 2, source: "developers.facebook.com/documentation/"
    + "ads-commerce/marketing-api/reference/ad-campaign" },
  tiktok: { aed: 184,
    source: "https://ads.tiktok.com/help/article/budget-and-bidding-faq" },
  linkedin: { aed: 37, source: page("linkedin-ads/create-ads") },
  snapchat: { aed: 5, source: page("snapchat-ads/create-ads") } };

/** Said on the form: an account may have a minimum of its own, which
 * is read only when the ad is built, before any ad starts. */
export const ADS_ACCOUNT_MINIMUM_NOTE = "Facebook and Instagram, "
  + "Google Search, X and Reddit may set their own minimum for your ad "
  + "account: if yours is higher than your budget gives it, we tell you "
  + "before any ad starts, and you raise the budget or untick that "
  + "platform.";

export type AdsNeed = { platform: "meta" | "tiktok" | "snapchat" | "youtube"
  | "linkedin" | "x" | "reddit"; field: string;
  kind: "uuid" | "page" | "yes" | "film" | "link"; ask: string; help: string;
  source: string };

export const ADS_NEEDS: readonly AdsNeed[] = [
  { platform: "meta", field: "meta-page", kind: "yes",
    ask: "Do you have a Facebook Page for your business that you manage?",
    help: "Ads run as your Page: create one in Facebook first. Instagram "
      + "ads also need your Instagram professional account linked to it.",
    source: page("meta-ads") },
  { platform: "tiktok", field: "tiktok-identity", kind: "yes",
    ask: "Is your TikTok account added in TikTok Ads Manager as an "
      + "identity?",
    help: "In TikTok Ads Manager, add your business's TikTok account as "
      + "an identity.", source: page("tiktok-ads/create-ads") },
  { platform: "snapchat", field: "snapchat-profile", kind: "uuid",
    ask: "Your Snapchat Public Profile ID",
    help: "In Snapchat Business Manager, open Public Profiles, choose "
      + "your profile and copy its ID.",
    source: page("snapchat-ads/create-ads") },
  { platform: "linkedin", field: "linkedin-page", kind: "page",
    ask: "Your LinkedIn Company Page ID",
    help: "Open your Company Page as its administrator: the number in "
      + "the page's address is its ID.",
    source: page("linkedin-ads/create-ads") },
  { platform: "linkedin", field: "linkedin-admin", kind: "yes",
    ask: "Are you an administrator or sponsored content poster of that "
      + "Company Page?",
    help: "If not, ask an administrator of the Page to give you one of "
      + "these roles.", source: page("linkedin-ads/create-ads") },
  { platform: "youtube", field: "youtube-film", kind: "film",
    ask: "The link of your film on your own YouTube channel",
    help: "Open the film on YouTube and copy its address.",
    source: page("google-ads/demand-gen") },
  { platform: "youtube", field: "youtube-own", kind: "yes",
    ask: "Is this film yours to advertise?",
    help: "Answer yes only if you own it, or have the right to use "
      + "everything in it in an advert.",
    source: page("google-ads/demand-gen") },
  { platform: "youtube", field: "youtube-site", kind: "link",
    ask: "The website address a click on the ad opens",
    help: "It begins https://",
    source: page("google-ads/demand-gen") },
  { platform: "x", field: "x-payment", kind: "yes",
    ask: "Does your X Ads account have a payment method?",
    help: "In X Ads, add a payment method.",
    source: page("x-ads/create-ads") },
  { platform: "reddit", field: "reddit-pixel", kind: "yes",
    ask: "Does your Reddit ad account have a pixel?",
    help: "In Reddit Ads Manager, open Events Manager and create a "
      + "pixel.", source: page("reddit-ads/create-ads") },
  { platform: "reddit", field: "reddit-profile", kind: "yes",
    ask: "Does your Reddit ad account have a profile to post from?",
    help: "In Reddit Ads Manager, add a profile.",
    source: page("reddit-ads/create-ads") },
];

const SHAPE: Record<AdsNeed["kind"], RegExp> = {
  uuid: /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i,
  page: /^(urn:li:organization:)?\d{3,20}$/,
  yes: /^yes$/,
  // a film on YouTube by its 11-character id, and nothing else
  film: new RegExp("^https://(?:(?:www\\.|m\\.)?youtube\\.com/"
    + "(?:watch\\?v=|shorts/)|youtu\\.be/)([\\w-]{11})"
    + "(?:[?&#]\\S*)?$"),
  link: /^https:\/\/[^\s"'<>]+\.[^\s"'<>]+$/,
};

/** The id of the film a YouTube address names, or nothing. */
export const adsYoutubeId = (url: string): string | undefined =>
  SHAPE.film.exec(url.trim())?.[1];

/** The names the client reads on the form. */
export const ADS_PLATFORM_NAMES: Readonly<Record<string, string>> = {
  meta: "Facebook and Instagram", tiktok: "TikTok", google: "Google Search",
  youtube: "YouTube", snapchat: "Snapchat", linkedin: "LinkedIn", x: "X",
  reddit: "Reddit" };
const named = (p: string) => ADS_PLATFORM_NAMES[p] ?? p;

export type AdsAnswers = Readonly<Partial<Record<string, string>>>;

/** The first answer a ticked platform still needs, or nothing. */
export function adsNeedsRefusal(ticked: readonly string[],
  answers: AdsAnswers = {}): string | undefined {
  const n = ADS_NEEDS.find((x) => ticked.includes(x.platform)
    && !SHAPE[x.kind].test((answers[x.field] ?? "").trim()));
  return n && `${named(n.platform)} needs this answer first: ${n.ask} `
    + `${n.help} Or untick ${named(n.platform)}`;
}

/** What the campaign writer reads: the ids of the ticked platforms. */
export function adsIdentityOf(ticked: readonly string[],
  answers: AdsAnswers = {}): Record<string, string> {
  return Object.fromEntries(ADS_NEEDS.filter((n) =>
    (n.kind === "uuid" || n.kind === "page")
    && ticked.includes(n.platform) && answers[n.field])
    .map((n) => [n.platform, answers[n.field]!.trim()]));
}

/** Why the monthly budget, split evenly over the ticked platforms and
 * spread over the plan's days, is under a platform's daily minimum. */
export function adsBudgetRefusal(monthlyAed: number,
  ticked: readonly string[]): string | undefined {
  const share = Math.floor(monthlyAed / ticked.length);
  const daily = Math.floor(share / ADS_PLAN_DAYS);
  const min = (p: string) => ADS_MINIMUMS[p]?.aed ?? 0;
  const p = [...ticked].sort((a, b) => min(b) - min(a))[0];
  if (p && share < 1) return `Your budget leaves a ticked platform `
    + `nothing: enter at least AED ${ticked.length} a month, or untick `
    + `a platform`;
  if (!p || daily >= min(p)) return undefined;
  return `${named(p)} needs at least AED ${min(p)} a day. Your budget `
    + `gives each platform AED ${daily} a day: enter at least AED `
    + `${min(p) * ADS_PLAN_DAYS * ticked.length} a month, or untick `
    + `${named(p)}`;
}

/** Why a ticked platform cannot be bought now: we have no writer for
 * it, or its connection is off on our side. */
export function adsOffRefusal(ticked: readonly string[],
  built: ReadonlySet<string>): string | undefined {
  const off = ticked.filter((p) => !built.has(p)).map(named);
  if (off.length === 0) return undefined;
  return `${off.join(", ")}: not available yet. Untick it to go on`;
}

/** Whether the ad on this platform links to the client's website:
 * every goal but awareness sends people there (Snapchat's followers
 * too), and Meta's, Reddit's and Google's ads always link to it.
 * YouTube opens the address given on the ads form instead, which the
 * form's own questions require. */
export const adsSendsToSite = (platform: string, goal: string) =>
  platform !== "youtube" && (platform === "meta" || platform === "reddit"
    || platform === "google" || goal === "visits"
    || (platform === "snapchat" && goal === "followers"));

/** The longest business name each shows on its ad. */
export const ADS_NAME_CAPS: Readonly<Record<string, number>> = {
  snapchat: 32, youtube: 25 };

/** Before payment: the business name fits every ticked platform's ad. */
export function adsNameRefusal(ticked: readonly string[],
  name: string): string | undefined {
  const p = ticked.find((x) => [...name].length
    > (ADS_NAME_CAPS[x] ?? Infinity));
  return p && `${named(p)} shows a business name of at most `
    + `${ADS_NAME_CAPS[p]} characters and yours is longer. `
    + `Untick ${named(p)}`;
}

/** Before payment: a ticked platform whose ad links to the website has
 * one to link to. */
export function adsSiteRefusal(ticked: readonly string[], goal: string,
  website: string | undefined): string | undefined {
  const on = ticked.filter((p) => adsSendsToSite(p, goal));
  if (website || on.length === 0) return undefined;
  const names = on.map(named).join(", ");
  return `${names}: the ad needs your website address. Add it in your `
    + `account setup, then pay, or untick ${names}`;
}

/** The same questions, for the agent of the first chat. */
export const adsNeedsNote = (): string => "Before payment the ads form "
  + "asks, only for a platform the client ticks: " + ADS_NEEDS.map((n) =>
  `${named(n.platform)}: ${n.ask} (${n.help})`).join(" ");
