// What a client must have, or answer, before we can start an ad on a
// platform: a client never pays for what we cannot start. One table,
// read by the form, the till, the writer's record and the first chat.

/** The most days one plan is spread over. */
export const ADS_PLAN_DAYS = 30;

const page = (p: string) => `docs.zernio.com/platforms/${p}`;

/** The least a day each takes, in dirhams, where one is stated. It is
 * never under the minimum the plan's forecast holds a platform at, or
 * the client would pay and then be held. Snapchat asks 5 in the ad
 * account's currency and LinkedIn 10 US dollars (their pages, read
 * 2026-12-25); TikTok's is the 50 US dollar campaign floor of the
 * ads specialist's sources (S9136; AED 3.6725 a dollar). The pages for
 * Meta, X, Reddit and Google state none. */
export const ADS_MINIMUMS: Readonly<Record<string,
  { aed: number; source: string }>> = {
  tiktok: { aed: 184,
    source: "skills/ppc-specialist/sources.md#S9136" },
  linkedin: { aed: 37, source: page("linkedin-ads/create-ads") },
  snapchat: { aed: 5, source: page("snapchat-ads/create-ads") } };

export type AdsNeed = { platform: "meta" | "tiktok" | "snapchat"
  | "linkedin" | "x" | "reddit"; field: string;
  kind: "uuid" | "page" | "yes"; ask: string; help: string;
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
};

/** The names the client reads on the form. */
export const ADS_PLATFORM_NAMES: Readonly<Record<string, string>> = {
  meta: "Facebook and Instagram", tiktok: "TikTok", google: "Google",
  snapchat: "Snapchat", linkedin: "LinkedIn", x: "X", reddit: "Reddit" };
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
  return Object.fromEntries(ADS_NEEDS.filter((n) => n.kind !== "yes"
    && ticked.includes(n.platform) && answers[n.field])
    .map((n) => [n.platform, answers[n.field]!.trim()]));
}

/** Why the monthly budget, split evenly over the ticked platforms and
 * spread over the plan's days, is under a platform's daily minimum. */
export function adsBudgetRefusal(monthlyAed: number,
  ticked: readonly string[]): string | undefined {
  const daily = Math.floor(Math.floor(monthlyAed / ticked.length)
    / ADS_PLAN_DAYS);
  const min = (p: string) => ADS_MINIMUMS[p]?.aed ?? 0;
  const p = [...ticked].sort((a, b) => min(b) - min(a))[0];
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
 * too), and Meta's, Reddit's and Google's ads always link to it. */
export const adsSendsToSite = (platform: string, goal: string) =>
  platform === "meta" || platform === "reddit" || platform === "google"
  || goal === "visits" || (platform === "snapchat" && goal === "followers");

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
