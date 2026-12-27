// The address of the site host, read here and nowhere else: what a
// client's domain points at, and what the live check compares it with.
export function siteHostIp(
  env: Record<string, string | undefined> = process.env,
): string | undefined {
  return env["MARKETING_SITE_HOST_IP"] || undefined;
}
