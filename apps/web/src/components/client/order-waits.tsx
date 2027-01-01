import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { chatRouteOf } from "../../lib/service-chats";
import { Button } from "../ui/button";

/** An order that waits for a logo or a website (LEDGER 4lu): the till's
 * own words, and both ways on. Theirs goes in the order's own chat;
 * without one, we make it in the chat of that service. */
export async function OrderWaits({ service, words }: {
  service: string; words: string }) {
  // held in English until its Arabic passes the gate (4wa)
  const t = await getTranslations("signup.checkoutHeld");
  const site = service === "search-optimisation";
  const go = [["send", chatRouteOf(service)],
    [site ? "buildSite" : "designLogo",
      chatRouteOf(site ? "website" : "logo")]] as const;
  return <div data-testid="order-waits" data-code="order-waits"
    className="grid gap-2">
    <p className="text-sm" role="status" dir="auto">{words}</p>
    {go.map(([key, href]) => href ? <Button asChild key={key}
      className="w-full sm:w-auto">
      <Link data-testid={key} href={href}><bdi>{t(key)}</bdi></Link>
    </Button> : null)}
  </div>;
}
