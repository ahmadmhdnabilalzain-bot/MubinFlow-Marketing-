import { getLocale, getTranslations } from "next-intl/server";
import { CheckCircle2 } from "lucide-react";
import { appLine } from "../../lib/app-lines";
import { Refusal } from "../refusal";

type Q = { r?: string; e?: string; m?: string };

/** What came of the last act: kept, or refused in the person's
 * language with the service's own words beside it. */
export async function Notice({ q }: { q: Q }) {
  const t = await getTranslations("me");
  if (q.e) return <div className="mb-4">
    <Refusal code={q.e} message={q.m ?? ""} /></div>;
  const checking = q.r === "checking";
  if (q.r !== "ok" && !checking) return null;
  const lang = await getLocale() === "ar" ? "ar" : "en";
  return <p role="status" className={
    "mb-4 flex items-center gap-2 rounded-2xl bg-accent-wash p-3 "
    + "text-sm text-accent"
  }><CheckCircle2 size={18} aria-hidden />{checking
    ? appLine("app-client-job", "last-check", lang) : t("kept")}</p>;
}
