import { getLocale, getTranslations } from "next-intl/server";
import { ShieldAlert } from "lucide-react";
import en from "../messages/en.json";
import { appLine } from "../lib/app-lines";

/** Codes whose line is held in English until its Arabic passes (4wa). */
const HELD: Record<string, string> = { "change-first": "app-client-job",
  "press-again": "app-client-job" };

/** A refusal in the person's language. A client reads only the plain
 * line of its code; the service's own reason and the code itself
 * show only where `internal` is set (the operator's pages). */
export async function Refusal({ code, message, internal = false }:
  { code: string; message: string; internal?: boolean }) {
  const t = await getTranslations("refusal");
  const known = t.has(code as never) ? code : "other";
  const app = HELD[code];
  // the locale is read only for a held line
  const title = app
    ? appLine(app, code, await getLocale() === "ar" ? "ar" : "en")
    : t(known as never);
  // a line with no approved Arabic is served in English: say so
  const english = app ? appLine(app, code, "en")
    : (en.refusal as Record<string, string>)[known];
  const held = title === english ? { lang: "en", dir: "ltr" as const } : {};
  return <div role="alert" className={
    "flex gap-3 rounded-app-card bg-app-bad-wash p-4 text-app-bad "
    + "shadow-app-ring"
  }>
    <ShieldAlert aria-hidden className="mt-0.5 shrink-0" size={20} />
    <div><p {...held} className="app-t-label !text-app-bad">{title}</p>
      {internal ? <>
        <p dir="auto" className="mt-1 text-sm opacity-90">{message}</p>
        <p className="mt-1 text-xs opacity-70 ltr-island">{code}</p>
      </> : null}</div>
  </div>;
}
