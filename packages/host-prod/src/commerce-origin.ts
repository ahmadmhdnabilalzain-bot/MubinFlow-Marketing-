// The app's address for links in mail and for sign-ins: its origin and
// base path.
import type { ProdHost } from "./build";

export function originOf(h: ProdHost,
  env: Record<string, string | undefined> = process.env): string {
  const set = h.config.app?.origin ?? env.APP_ORIGIN?.trim();
  if (!set) return "";
  const base = (env.MARKETING_BASE_PATH ?? "/marketing").trim()
    .replace(/^\/+|\/+$/g, "");
  return `${new URL(set).origin}${base ? `/${base}` : ""}`;
}
