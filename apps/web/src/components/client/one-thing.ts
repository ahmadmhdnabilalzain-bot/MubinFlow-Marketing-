// The single thing that waits for approval, named for the home banner
// with its own action.
import { getTranslations } from "next-intl/server";
import { asksOf } from "../../server/data/mine-ask";
import type { Seat } from "../../server/seat";
import type { OneThing } from "./home-status";

export async function oneThing(seat: Seat): Promise<OneThing | null> {
  const t = await getTranslations("me.waiting");
  const r = await asksOf(seat, seat.client!);
  const a = r.ok ? r.value[0] : undefined;
  if (!a) return null;
  const go = { href: "/client/waiting", label: t("read") };
  if (a.type === "piece") {
    return { title: t("piece"), go: { label: t("open"),
      href: `/client/piece/${a.post.id}` } };
  }
  if (a.type === "document") return { title: a.name, go };
  if (a.type === "send") {
    return { title: t(a.channel === "email" ? "sendEmail"
      : "sendWhatsapp"), go };
  }
  return { title: t("otherTitle"), go };
}
