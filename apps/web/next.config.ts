import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { normaliseBase } from "./src/lib/base-path";

const withIntl = createNextIntlPlugin("./src/i18n/request.ts");

const basePath = normaliseBase(process.env.MARKETING_BASE_PATH);

const config: NextConfig = {
  ...(basePath ? { basePath } : {}),
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  poweredByHeader: false,
  // Native addons cannot be bundled; Node loads them as they are.
  serverExternalPackages: [
    "@napi-rs/canvas", "paper", "harfbuzzjs", "fontkit", "opentype.js",
    "playwright-core", "esbuild",
  ],
  // talent sign-up uploads: a permit and a few sample photos or videos
  experimental: { serverActions: { bodySizeLimit: "100mb" } },
  agentRules: false,
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
  async headers() {
    return [{ source: "/:path*", headers: [
      { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
      { key: "Cache-Control", value: "private, no-store" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "same-origin" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Strict-Transport-Security",
        value: "max-age=63072000; includeSubDomains" },
      { key: "Permissions-Policy",
        value: "camera=(), microphone=(), geolocation=()" },
    ] }];
  },
};
export default withIntl(config);
