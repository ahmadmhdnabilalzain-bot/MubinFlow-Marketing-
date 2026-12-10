// Our standard GA4 names, as data: the dimensions and metrics a
// marketing report may ask for, and the named reports built from
// them. This is our own short list, not the service's: the service
// refuses a name it does not know, and says so in its own words.
export const GA4_DIMENSIONS = ["date", "country", "city",
  "deviceCategory", "browser", "operatingSystem", "language",
  "newVsReturning", "hostName", "pagePath", "pageTitle",
  "landingPagePlusQueryString", "pageReferrer", "eventName",
  "sessionDefaultChannelGroup", "sessionSource", "sessionMedium",
  "sessionSourceMedium", "sessionCampaignName",
  "firstUserDefaultChannelGroup", "firstUserSource", "firstUserMedium",
] as const;

export const GA4_METRICS = ["activeUsers", "totalUsers", "newUsers",
  "sessions", "engagedSessions", "engagementRate", "bounceRate",
  "averageSessionDuration", "sessionsPerUser", "screenPageViews",
  "eventCount", "keyEvents", "userEngagementDuration", "transactions",
  "purchaseRevenue", "totalRevenue"] as const;

export const GA4_REALTIME_DIMENSIONS = ["country", "city",
  "deviceCategory", "platform", "streamName", "unifiedScreenName",
  "eventName", "minutesAgo"] as const;
export const GA4_REALTIME_METRICS = ["activeUsers", "eventCount",
  "keyEvents", "screenPageViews"] as const;

/** Referrers that stand for an AI assistant (a partial match). */
export const AI_REFERRER_PATTERN = "chatgpt|openai|perplexity|"
  + "gemini\\.google|copilot\\.microsoft|claude\\.ai|you\\.com";

export type Ga4Named = { dimensions: string[]; metrics: string[];
  filter?: { dimension: string; regex: string };
  orderBy: string; };

export const GA4_REPORTS: Record<string, Ga4Named> = {
  acquisition: { dimensions: ["sessionDefaultChannelGroup"],
    metrics: ["sessions", "totalUsers", "newUsers", "engagedSessions",
      "engagementRate", "keyEvents"], orderBy: "sessions" },
  "source-medium": { dimensions: ["sessionSourceMedium"],
    metrics: ["sessions", "totalUsers", "engagementRate", "keyEvents"],
    orderBy: "sessions" },
  "landing-pages": { dimensions: ["landingPagePlusQueryString"],
    metrics: ["sessions", "engagementRate", "bounceRate", "keyEvents"],
    orderBy: "sessions" },
  events: { dimensions: ["eventName"],
    metrics: ["eventCount", "totalUsers", "keyEvents"],
    orderBy: "eventCount" },
  geography: { dimensions: ["country", "city"],
    metrics: ["sessions", "totalUsers", "keyEvents"],
    orderBy: "sessions" },
  devices: { dimensions: ["deviceCategory"],
    metrics: ["sessions", "totalUsers", "engagementRate", "keyEvents"],
    orderBy: "sessions" },
  daily: { dimensions: ["date"],
    metrics: ["sessions", "totalUsers", "newUsers", "keyEvents"],
    orderBy: "date" },
  "ai-referrals": { dimensions: ["sessionSource"],
    metrics: ["sessions", "totalUsers", "engagementRate", "keyEvents"],
    filter: { dimension: "sessionSource", regex: AI_REFERRER_PATTERN },
    orderBy: "sessions" },
};
