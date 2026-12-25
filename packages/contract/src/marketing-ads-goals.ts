// Which platform can run which goal of the ads order form. A pair that
// is not here is refused at the form, so before any payment: no goal is
// turned into another. Meta's enquiries and bookings also need the
// client's instant form (the form asks for it).

/** For each goal, the platforms our writers make its ad on. */
export const ADS_GOAL_PLATFORMS = {
  enquiries: ["meta", "google"],
  bookings: ["meta", "google"],
  sales: ["google"],
  installs: [],
  followers: ["meta", "tiktok", "snapchat", "linkedin", "x"],
  visits: ["meta", "tiktok", "google", "snapchat", "linkedin", "x",
    "reddit"],
  awareness: ["meta", "tiktok", "google", "snapchat", "linkedin", "x",
    "reddit"],
} as const;

/** The names the client reads on the form. */
const PLATFORM: Record<string, string> = {
  meta: "Facebook and Instagram", tiktok: "TikTok", google: "Google",
  snapchat: "Snapchat", linkedin: "LinkedIn", x: "X", reddit: "Reddit" };
const GOAL: Record<string, string> = { enquiries: "Enquiries",
  sales: "Sales", visits: "Visits", followers: "Followers",
  bookings: "Bookings", installs: "App installs",
  awareness: "Awareness" };

/** Why the ticked platforms cannot run this goal, or nothing. */
export function adsGoalRefusal(goal: string,
  ticked: readonly string[]): string | undefined {
  const can: readonly string[] =
    ADS_GOAL_PLATFORMS[goal as keyof typeof ADS_GOAL_PLATFORMS] ?? [];
  if (can.length === 0) return `no platform can run ads for `
    + `${GOAL[goal]} yet. Choose another goal`;
  const not = ticked.filter((p) => !can.includes(p))
    .map((p) => PLATFORM[p]);
  if (not.length === 0) return undefined;
  return `${not.join(", ")} cannot run ads for ${GOAL[goal]}. Choose `
    + `another goal, or untick ${not.join(", ")}`;
}
