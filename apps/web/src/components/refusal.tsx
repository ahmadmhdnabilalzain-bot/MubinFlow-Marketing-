import { getLocale, getTranslations } from "next-intl/server";
import { ShieldAlert } from "lucide-react";
import { appLine } from "../lib/app-lines";

/** Codes whose line is held in English until its Arabic passes (4wa). */
const HELD: Record<string, string> = { "change-first": "app-client-job" };

/** A refusal in the person's language. A client reads only the plain
 * line of its code; the service's own reason and the code itself
 * show only where `internal` is set (the operator's pages). */
export async function Refusal({ code, message, internal = false }:
  { code: string; message: string; internal?: boolean }) {
  const t = await getTranslations("refusal");
  const lang = await getLocale() === "ar" ? "ar" : "en";
  const title = HELD[code] ? appLine(HELD[code], code, lang)
    : t.has(code as never) ? t(code as never) : t("other");
  return <div role="alert" className={
    "flex gap-3 rounded-app-card bg-app-bad-wash p-4 text-app-bad "
    + "shadow-app-ring"
  }>
    <ShieldAlert aria-hidden className="mt-0.5 shrink-0" size={20} />
    <div><p className="app-t-label !text-app-bad">{title}</p>
      {internal ? <>
        <p dir="auto" className="mt-1 text-sm opacity-90">{message}</p>
        <p className="mt-1 text-xs opacity-70 ltr-island">{code}</p>
      </> : null}</div>
  </div>;
}
