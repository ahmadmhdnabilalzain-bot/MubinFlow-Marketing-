import type { MetadataRoute } from "next";
import { getLocale } from "next-intl/server";
import { isLocale } from "../i18n/config";
import { manifestFor } from "../lib/pwa";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const raw = await getLocale();
  return manifestFor(isLocale(raw) ? raw : "en");
}
