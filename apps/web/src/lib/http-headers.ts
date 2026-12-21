// The response headers the app sends on every address, and the one
// exception: the hashed files under /_next/static, which never change
// under the same name, so they are cached for a year. A later rule
// replaces an earlier one for the same key, so the exception is last.
export const NO_STORE = "private, no-store";
export const IMMUTABLE = "public, max-age=31536000, immutable";

/** Everything the app may do with the browser's own features: nothing,
 * apart from paying on its own page. */
export const PERMISSIONS = [
  "camera=()", "microphone=()", "geolocation=()", "usb=()",
  "bluetooth=()", "serial=()", "accelerometer=()", "gyroscope=()",
  "magnetometer=()", "interest-cohort=()", "payment=(self)",
].join(", ");

type Rule = { source: string; headers: { key: string; value: string }[] };

export function appHeaders(): Rule[] {
  return [
    { source: "/:path*", headers: [
      { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
      { key: "Cache-Control", value: NO_STORE },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "same-origin" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Strict-Transport-Security",
        value: "max-age=63072000; includeSubDomains" },
      { key: "Permissions-Policy", value: PERMISSIONS },
      { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
      { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
    ] },
    { source: "/_next/static/:path*", headers: [
      { key: "Cache-Control", value: IMMUTABLE },
    ] },
  ];
}
