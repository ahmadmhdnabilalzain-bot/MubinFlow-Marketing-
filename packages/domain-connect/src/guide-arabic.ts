// The gate on Arabic (LEDGER 4me): a fixed Arabic text of a guide is
// served only when its review record passes for exactly that text.
// The texts are listed here as lines with their English; the records
// are filed beside the guides (guides/arabic-records/).
import {
  marketingArabicRecordPasses, type MarketingArabicLine,
} from "@payroll/marketing-arabic-gate/record";
import type { Guide, Text } from "./guide-types";

/** The words the page itself adds around a guide's steps. */
export const RENDER_LABELS: Record<"title" | "slot" | "help", Text> = {
  title: { en: "Connect your domain: set-up guide",
    ar: "ربط النطاق: دليل الإعداد" },
  slot: { en: "Picture of this screen goes here",
    ar: "مكان صورة هذه الشاشة" },
  help: { en: "The provider's own help page",
    ar: "صفحة المساعدة لدى المزوّد" } };

/** The line served in Arabic's place while its record is not passing. */
export const HOLDING_LINES: Record<"guide" | "plain", Text> = {
  guide: { en: "The Arabic version of this guide is being prepared. "
    + "The English version follows.",
  ar: "يجري إعداد النسخة العربية من هذا الدليل، وتجد أدناه النسخة "
    + "الإنجليزية." },
  plain: { en: "The Arabic version of this message is being prepared. "
    + "The English version follows.",
  ar: "يجري إعداد النسخة العربية من هذه الرسالة، وتجد أدناه النسخة "
    + "الإنجليزية." } };

const line = (id: string, t: Text): MarketingArabicLine =>
  ({ id, ar: t.ar, en: t.en });

/** Every Arabic text of one guide, in a fixed order. */
export function marketingGuideArabicLines(g: Guide): MarketingArabicLine[] {
  return [line(`${g.id}.provider`, g.provider), line(`${g.id}.root`, g.root),
    ...g.steps.map((s) => line(`${g.id}.${s.id}`, s.text))];
}

/** The Arabic texts shared by all guides and by the plain sentences. */
export function marketingCommonArabicLines(): MarketingArabicLine[] {
  return [...Object.entries(RENDER_LABELS).map(([k, t]) =>
    line(`render.${k}`, t)),
  ...Object.entries(HOLDING_LINES).map(([k, t]) => line(`holding.${k}`, t))];
}

export type ArabicRecords = Readonly<Record<string, unknown>>;

/** True when this guide's Arabic and the shared Arabic both pass. */
export const marketingGuideArabicServed = (
  g: Guide, recs: ArabicRecords,
): boolean => marketingArabicRecordPasses(recs[g.id],
  marketingGuideArabicLines(g)) && marketingCommonServed(recs);

/** True when the shared texts (labels, holding lines) pass. */
export const marketingCommonServed = (recs: ArabicRecords): boolean =>
  marketingArabicRecordPasses(recs["common"], marketingCommonArabicLines());
