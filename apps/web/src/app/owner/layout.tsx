import type { Metadata } from "next";
import { Shell } from "../../components/shell";
import { OwnerNav } from "../../components/owner/nav";
import { requireOwner } from "../../server/owner/access";
import { screenLang } from "../../server/owner/page";
import { NAV, UI } from "../../owner/ui-words";
import { l, say } from "../../owner/model";

export const metadata: Metadata = { title: "Owner",
  robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function OwnerLayout({ children }:
  { children: React.ReactNode }) {
  const seat = await requireOwner();
  const lang = await screenLang();
  return <Shell kit wide obsidian seat={seat} home="/owner">
    <OwnerNav label={say(UI.nav, lang)} items={NAV.map(([href, , name]) =>
      ({ href, label: say(name, lang) })).concat([{ href: "/sign/orders",
      label: say(l("Sign", "توقيع"), lang) }, { href: "/team/queue",
      label: say(l("Team queue", "قائمة الفريق"), lang) }])} />
    {children}
  </Shell>;
}
