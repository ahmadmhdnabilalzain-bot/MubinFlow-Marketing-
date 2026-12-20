import { getLocale, getTranslations } from "next-intl/server";
import { Languages } from "lucide-react";
import { setLocale } from "../app/actions";

/** One button that changes the language and keeps the page. */
export async function LangSwitch() {
  const l = await getLocale();
  const t = await getTranslations("shell");
  const next = l === "ar" ? "en" : "ar";
  return <form action={setLocale}>
    <input type="hidden" name="locale" value={next} />
    <button type="submit" lang={next} aria-label={t("language")}
      className={
        "inline-flex min-h-11 items-center gap-2 rounded-xl "
        + "px-3 text-sm text-ink-2 hover:bg-wash"
      }>
      <Languages size={18} aria-hidden />
      <span className="hidden sm:inline">
        {next === "ar" ? "العربية" : "English"}</span>
      <span className="sm:hidden" aria-hidden>
        {next === "ar" ? "ع" : "EN"}</span>
    </button>
  </form>;
}
