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
        "inline-flex min-h-11 min-w-11 items-center justify-center "
        + "gap-2 rounded-xl px-2.5 text-sm text-ink-2 hover:bg-sunk"
      }>
      <Languages size={18} aria-hidden />
      <span className="hidden sm:inline">
        {next === "ar" ? "العربية" : "English"}</span>
    </button>
  </form>;
}
