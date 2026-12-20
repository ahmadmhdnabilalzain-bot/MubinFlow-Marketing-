import { getTranslations } from "next-intl/server";
import { Check } from "lucide-react";
import { Card, CardHeader } from "../app";
import type { Quality } from "../../lib/job-quality";

/** The checks the build passed, in plain words. Hidden when the
 * build has no passed record. */
export async function JobQuality({ checks }:
  { checks: Quality[] | null }) {
  if (!checks) return null;
  const t = await getTranslations("me.jobProgress.quality");
  return <Card data-testid="quality">
    <CardHeader level={2} title={t("title")} hint={t("lead")} />
    <ul className="m-0 grid list-none gap-2.5 p-0 sm:grid-cols-2">
      {checks.map((k) =>
        <li key={k} data-testid="check" data-check={k}
          className="app-t-body flex items-center gap-2.5">
          <span aria-hidden className={"grid size-5 shrink-0 "
            + "place-items-center rounded-full bg-app-ok-wash text-app-ok"}>
            <Check size={12} strokeWidth={3} /></span>
          {t(`check.${k}` as never)}</li>)}</ul>
  </Card>;
}
