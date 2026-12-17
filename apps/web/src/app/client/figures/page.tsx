import { getTranslations } from "next-intl/server";
import { FiguresBody } from "../../../components/client/figures-body";
import { FiguresHero } from "../../../components/client/figures-hero";
import { ScreenHero } from "../../../components/ui/hero";
import { Refusal } from "../../../components/refusal";
import { spanOf } from "../../../client/figures";
import { figuresOf } from "../../../server/data/mine-figures";
import { requireClientPerson } from "../../../server/seat";
import { pageTitle } from "../../../lib/page-title";

export const generateMetadata = pageTitle("clientFigures");

export default async function Figures({ searchParams }:
  { searchParams: Promise<{ span?: string }> }) {
  const seat = await requireClientPerson();
  const t = await getTranslations("me.figures");
  const span = spanOf((await searchParams).span);
  const r = await figuresOf(seat, seat.client, span);
  if (!r.ok) return <Refusal code={r.code} message={r.message} />;
  return <div className="stagger">
    <ScreenHero art="columns" title={t("title")} lead={t("lead")}>
      <FiguresHero targets={r.value.targets} /></ScreenHero>
    <FiguresBody v={r.value} base="/client/figures" />
  </div>;
}
