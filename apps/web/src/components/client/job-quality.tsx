import { getTranslations } from "next-intl/server";
import { Check } from "lucide-react";
import { Card } from "../ui/card";
import type { Quality } from "../../lib/job-quality";

/** The checks the build passed, in plain words. Hidden when the
 * build has no passed record. */
export async function JobQuality({ checks }:
  { checks: Quality[] | null }) {
  if (!checks) return null;
  const t = await getTranslations("me.jobProgress.quality");
  return <Card data-testid="quality">
    <h2 className="text-lg font-semibold">{t("title")}</h2>
    <p className="text-sm text-ink-2">{t("lead")}</p>
    <ul className="mt-3 grid gap-2 sm:grid-cols-2">{checks.map((k) =>
      <li key={k} data-testid="check" data-check={k}
        className="flex items-center gap-2 text-sm">
        <Check size={16} aria-hidden className="shrink-0 text-accent" />
        {t(`check.${k}` as never)}</li>)}</ul>
  </Card>;
}
