// What the client reads first: the short proposal, written to win.
import { getLocale, getTranslations } from "next-intl/server";
import { day } from "../../lib/format";
import { isLocale } from "../../i18n/config";
import type { ProposalView } from "../../server/data/mine-types";

export async function Proposal({ p }: { p: ProposalView }) {
  const t = await getTranslations("me.proposal");
  const raw = await getLocale();
  const locale = isLocale(raw) ? raw : "en";
  return <section data-testid="proposal" className="grid gap-4">
    <p dir="auto" className="text-base leading-relaxed">{p.opportunity}</p>
    <div>
      <h3 className="text-base font-semibold">{t("costing")}</h3>
      <ol className="mt-2 grid list-decimal gap-2 ps-5 text-sm">
        {p.costingYou.map((c) => <li key={c.problem} dir="auto">
          {c.problem} <span className="text-ink-2">{c.worth}</span></li>)}
      </ol>
    </div>
    <div>
      <h3 className="text-base font-semibold">{t("firstDays")}</h3>
      <ul className="mt-2 grid gap-1 text-sm">
        {[p.firstDays.days30, p.firstDays.days60, p.firstDays.days90]
          .map((x) => <li key={x} dir="auto">{x}</li>)}
      </ul>
    </div>
    <p dir="auto" className="text-sm text-ink-2">{p.needFromYou}</p>
    <p dir="auto" className="text-sm font-medium">{p.nextStep.step}{" "}
      <span className="text-ink-2">{t("by", {
        at: day(locale, p.nextStep.date) })}</span></p>
  </section>;
}
