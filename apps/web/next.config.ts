import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { normaliseBase } from "./src/lib/base-path";
import { appHeaders } from "./src/lib/http-headers";
import { rootRedirects } from "./src/lib/root-routes";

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
  async headers() { return appHeaders(); },
  async redirects() { return rootRedirects(basePath); },
};
export default withIntl(config);
