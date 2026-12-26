// What the order screens say from the held store, each marked with the
// language it is really in (LEDGER 4wa): English stays English until its
// Arabic passes, on the Arabic screens too.
import { Fragment } from "react";
import { appLine } from "../../lib/app-lines";
import type { ServiceChat } from "../../lib/service-chats";
import { shownDir, shownLang }
  from "../../../../../org/client-arabic/lines";

type Lang = "en" | "ar";

/** One line of the `app-home` group. */
export function AppHome({ id, lang, vars = {} }: { id: string;
  lang: Lang; vars?: Record<string, string | number> }) {
  return <span lang={shownLang(lang, `app-home.${id}`)}
    dir={shownDir(lang, `app-home.${id}`)}>
    {appLine("app-home", id, lang, vars)}</span>;
}

/** The services of an order, each by its own name. */
export function ServiceNames({ of, lang }:
  { of: readonly ServiceChat[]; lang: Lang }) {
  return <>{of.map((s, i) => {
    const arabic = lang === "ar" && s.name.ar !== s.name.en;
    return <Fragment key={s.id}>{i ? " · " : ""}
      <span lang={arabic ? "ar" : "en"} dir={arabic ? "rtl" : "ltr"}>
        {arabic ? s.name.ar : s.name.en}</span></Fragment>;
  })}</>;
}
