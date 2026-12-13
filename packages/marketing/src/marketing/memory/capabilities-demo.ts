// Capability records for the demo platform's three ids, as the
// contract types them: the connector is driven by these.
import type { MarketingCapability } from "@payroll/contract";
import { MarketingCapability as Schema } from "@payroll/contract";

type Row = { platform: string; operation: string; kinds?: string[];
  offered?: boolean; total?: boolean };

const ADS = ["createCampaign", "updateCampaign", "createAudience",
  "activate", "pause", "setAccountLimit", "boost", "read", "readResults",
  "readSpend", "readInvoices"];
const SOCIAL = ["read", "readResults", "listConversations", "reply",
  "moderate"];

const ROWS: Row[] = [
  { platform: "instagram", operation: "publish",
    kinds: ["image", "carousel", "short-video", "story", "text"] },
  { platform: "instagram", operation: "removePost" },
  ...SOCIAL.map((operation) => ({ platform: "instagram", operation })),
  { platform: "tiktok", operation: "publish",
    kinds: ["short-video", "image"] },
  { platform: "tiktok", operation: "removePost", offered: false },
  ...["read", "readResults"].map((operation) =>
    ({ platform: "tiktok", operation })),
  ...ADS.map((operation) => ({ platform: "meta-ads", operation,
    total: true })),
];

/** The demonstration platform states a daily limit for every row: 25
 * posts a day, and 1,000 of any other call, held by the account. */
const quotaOf = (operation: string) => ({ amount: operation === "publish"
  ? 25 : 1000, per: "day" as const, heldBy: "account" as const });

/** The demo capability records. `totalEnforced` says whether the
 * advertising platform holds a campaign to its total. */
export function marketingDemoCapabilities(
  options: { totalEnforced?: boolean } = {},
): MarketingCapability[] {
  const out: MarketingCapability[] = [];
  for (const r of ROWS) {
    for (const kind of r.kinds ?? [undefined]) {
      const offered = r.offered ?? true;
      out.push(Schema.parse({
        platform: r.platform, operation: r.operation,
        ...(kind ? { contentKind: kind } : {}), offered,
        ...(offered ? { source: { page: `https://docs.example/${r.platform}`,
          date: "2026-12-06" } } : {}),
        limits: [], quota: quotaOf(r.operation),
        ...(r.total ? { totalEnforced: options.totalEnforced ?? true } : {}),
        holderConfirmsEachPost: r.platform === "tiktok",
        consentsToAsk: [],
      }));
    }
  }
  return out;
}
