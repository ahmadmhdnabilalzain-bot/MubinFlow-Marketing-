import type { Metadata, Viewport } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import { dirOf, isLocale } from "../i18n/config";
import localFont from "next/font/local";
import "./globals.css";

// Two Latin and two Arabic faces, all SIL Open Font Licence 1.1
// (texts beside the files): Bricolage Grotesque for display, Inter for
// text; Noto Kufi Arabic for display, Noto Sans Arabic for text.
const display = localFont({ src: "./fonts/bricolage-latin.woff2",
  variable: "--f-display", weight: "200 800", display: "swap" });
const text = localFont({ src: "./fonts/inter-latin.woff2",
  variable: "--f-text", weight: "100 900", display: "swap" });
const arDisplay = localFont({ src: "./fonts/noto-kufi-arabic.woff2",
  variable: "--f-ar-display", weight: "100 900", display: "swap" });
const arText = localFont({ src: "./fonts/noto-sans-arabic.woff2",
  variable: "--f-ar-text", weight: "100 900", display: "swap" });
const faces = [display, text, arDisplay, arText]
  .map((f) => f.variable).join(" ");

export async function generateMetadata(): Promise<Metadata> {
  const brand = (await getTranslations("shell"))("brand");
  return {
    title: { default: brand, template: `%s · ${brand}` },
    robots: { index: false, follow: false, nocache: true,
      googleBot: { index: false, follow: false } },
  };
}
export const viewport: Viewport = { width: "device-width",
  initialScale: 1, themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F4F6F8" },
    { media: "(prefers-color-scheme: dark)", color: "#10151C" }] };

export default async function RootLayout({ children }:
  { children: React.ReactNode }) {
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  const messages = await getMessages();
  return <html lang={locale} dir={dirOf(locale)} className={faces}>
    <body>
      <NextIntlClientProvider locale={locale} messages={messages}>
        {children}
      </NextIntlClientProvider>
    </body>
  </html>;
}
