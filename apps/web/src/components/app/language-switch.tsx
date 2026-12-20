import { setLocale } from "../../app/actions";
import { cn } from "../../lib/cn";

const OPTIONS = [{ code: "en", name: "English" },
  { code: "ar", name: "العربية" }] as const;

/** English and Arabic, both always visible, so nobody has to find the
 * way back. Posts to the existing language action and keeps the page. */
export function LanguageSwitch({ locale, label }:
  { locale: "en" | "ar"; label: string }) {
  return <form action={setLocale} role="group" aria-label={label}
    className="inline-flex rounded-full bg-app-sunken p-0.5">
    {OPTIONS.map((o) => <button key={o.code} type="submit" name="locale"
      value={o.code} lang={o.code} aria-pressed={locale === o.code}
      className={cn("app-focus min-h-11 min-w-16 rounded-full px-3.5 "
        + "text-[0.9375rem] font-medium transition-colors "
        + "duration-(--app-dur-fast) md:min-h-9",
        locale === o.code ? "bg-app-surface text-app-ink shadow-app-ring"
          : "text-app-text-2 hover:text-app-ink")}>{o.name}</button>)}
  </form>;
}
