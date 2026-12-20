import type { Metadata, Viewport } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import { dirOf, isLocale } from "../i18n/config";
import { fontVariables } from "../lib/app-fonts";
import { PwaRegister } from "../components/pwa-register";
import "./globals.css";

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
    { media: "(prefers-color-scheme: light)", color: "#fbfaf7" },
    { media: "(prefers-color-scheme: dark)", color: "#101214" }] };

export default async function RootLayout({ children }:
  { children: React.ReactNode }) {
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  const messages = await getMessages();
  return <html lang={locale} dir={dirOf(locale)}
    className={fontVariables}>
    <body>
      <NextIntlClientProvider locale={locale} messages={messages}>
        {children}
        <PwaRegister />
      </NextIntlClientProvider>
    </body>
  </html>;
}
