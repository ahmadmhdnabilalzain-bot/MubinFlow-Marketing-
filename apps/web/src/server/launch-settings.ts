// The job page fingerprints what a client approves from the same settings
// the runner launches with. Without them here, what is approved would not
// match what goes up, so their absence is said as the app starts.
const NEEDED = ["SITE_FORM_INBOX", "MARKETING_ORDERS_DIR"];

/** The settings missing while launches are switched on. */
export function launchSettingsMissing(
  env: Record<string, string | undefined>): string[] {
  if (!env["MARKETING_SITE_STAGING_ACCOUNT_ID"]) return [];
  return NEEDED.filter((name) => !env[name]);
}
