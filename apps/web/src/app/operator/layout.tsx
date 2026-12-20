import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { operatorUi } from "../../server/flags";
import { Shell } from "../../components/shell";
import { requireOperator } from "../../server/seat";

const LINKS = [["/operator", "clients"], ["/operator/standing", "standing"],
  ["/operator/health", "health"], ["/operator/costs", "costs"],
  ["/operator/first-shot", "firstShot"],
] as const;

export default async function OperatorLayout({ children }:
  { children: React.ReactNode }) {
  if (!operatorUi()) notFound();
  const seat = await requireOperator();
  const t = await getTranslations("operator.nav");
  return <Shell seat={seat} home="/operator" wide>
    <nav aria-label={t("label")} className="mb-5 flex flex-wrap gap-2">
      {LINKS.map(([href, key]) => <Link key={key} href={href}
        className={"inline-flex min-h-11 items-center rounded-full "
          + "border border-line px-4 text-sm text-ink-2 hover:bg-wash"}>
        {t(key)}</Link>)}
    </nav>
    {children}
  </Shell>;
}
