// The consent check. Nothing leaves this package without it.
// The state uses the four Google consent-mode names, so the site
// banner, the tags and this package read one shape.
import { z } from "zod";

const Grant = z.enum(["granted", "denied"]);

export const Consent = z.object({
  ad_storage: Grant,
  analytics_storage: Grant,
  ad_user_data: Grant,
  ad_personalization: Grant,
});
export type Consent = z.infer<typeof Consent>;
export type Platform = "meta" | "ga4";

export type Decision =
  | { ok: true }
  | { ok: false; reason: string };

/** Unknown, partial or missing consent is treated as denied. */
export function decide(raw: unknown, platform: Platform): Decision {
  const c = Consent.safeParse(raw);
  if (!c.success) return { ok: false, reason: "consent not recorded" };
  const v = c.data;
  if (platform === "meta") {
    const need = ["ad_storage", "ad_user_data"] as const;
    const no = need.filter((k) => v[k] !== "granted");
    return no.length
      ? { ok: false, reason: `consent denied: ${no.join(", ")}` }
      : { ok: true };
  }
  return v.analytics_storage === "granted"
    ? { ok: true }
    : { ok: false, reason: "consent denied: analytics_storage" };
}

/** Whether hashed contact fields may be sent to the platform. */
export function mayShareContact(c: Consent): boolean {
  return c.ad_user_data === "granted";
}
