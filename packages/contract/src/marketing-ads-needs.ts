// What a client must have, or answer, before we can start an ad on a
// platform: a client never pays for what we cannot start. One table,
// read by the form, the till, the writer's record and the first chat.

/** The most days one plan is spread over. */
export const ADS_PLAN_DAYS = 30;

/** The least a day each takes, in dirhams. Snapchat asks 5 in the ad
 * account's currency; LinkedIn asks 10 US dollars (AED 3.6725 each). */
export const ADS_MIN_DAILY_AED: Readonly<Record<string, number>> = {
  linkedin: 37, snapchat: 5 };

export type AdsNeed = { platform: "snapchat" | "linkedin" | "reddit";
  field: string; kind: "uuid" | "page" | "yes"; ask: string;
  help: string };

export const ADS_NEEDS: readonly AdsNeed[] = [
  { platform: "snapchat", field: "snapchat-profile", kind: "uuid",
    ask: "Your Snapchat Public Profile ID",
    help: "In Snapchat Business Manager, open Public Profiles, choose "
      + "your profile and copy its ID." },
  { platform: "linkedin", field: "linkedin-page", kind: "page",
    ask: "Your LinkedIn Company Page ID",
    help: "Open your Company Page as its administrator: the number in "
      + "the page's address is its ID." },
  { platform: "linkedin", field: "linkedin-admin", kind: "yes",
    ask: "Are you an administrator of that Company Page?",
    help: "If not, ask an administrator of the Page to add you as one." },
  { platform: "reddit", field: "reddit-pixel", kind: "yes",
    ask: "Does your Reddit ad account have a pixel?",
    help: "In Reddit Ads Manager, open Events Manager and create a "
      + "pixel." },
  { platform: "reddit", field: "reddit-profile", kind: "yes",
    ask: "Does your Reddit ad account have a profile to post from?",
    help: "In Reddit Ads Manager, add a profile." },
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
  const min = (p: string) => ADS_MIN_DAILY_AED[p] ?? 0;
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

/** The same questions, for the agent of the first chat. */
export const adsNeedsNote = (): string => "Before payment the ads form "
  + "asks, only for a platform the client ticks: " + ADS_NEEDS.map((n) =>
  `${named(n.platform)}: ${n.ask} (${n.help})`).join(" ");
