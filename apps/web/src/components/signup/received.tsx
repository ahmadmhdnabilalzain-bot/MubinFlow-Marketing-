import { getLocale } from "next-intl/server";
import Link from "next/link";
import { AppHome } from "../client/app-home-line";

/** Money is here and work waits: the one sentence kept with the
 * payment, the same on every screen, and under it the way to the chat
 * where the client can bring what is missing. */
export async function Received({ why, href }:
  { why: string; href?: string | null | undefined }) {
  const lang = href && await getLocale() === "ar" ? "ar" : "en";
  return <div className="grid gap-1">
    <p role="status" data-testid="received" lang="en" dir="ltr"
      className="rounded-xl bg-wash px-4 py-3 text-sm">{why}</p>
    {href ? <Link data-testid="received-mend" href={href}
      className="inline-flex min-h-11 items-center px-4 underline">
      <AppHome id="answers-go" lang={lang} /></Link> : null}
  </div>;
}
