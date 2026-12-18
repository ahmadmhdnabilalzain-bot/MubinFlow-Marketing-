import { createContext, useContext, type CSSProperties, type ReactNode }
  from "react";
import { MARKETING_CSS } from "./styles";
import { MARKETING_STRINGS, type MarketingStrings } from "./strings";
import { MARKETING_DEFAULT_THEME, marketingDir, marketingThemeVars,
  type MarketingLang, type MarketingMode, type MarketingTheme }
  from "./theme";

type Ctx = { lang: MarketingLang; dir: "ltr" | "rtl";
  mode: MarketingMode; t: MarketingStrings };

const DEFAULT: Ctx = { lang: "en", dir: "ltr", mode: "light",
  t: MARKETING_STRINGS.en };
const MarketingContext = createContext<Ctx>(DEFAULT);

/** Language, direction, mode and UI words for the components below. */
export const useMarketing = (): Ctx => useContext(MarketingContext);

export type MarketingProviderProps = {
  lang?: MarketingLang;
  mode?: MarketingMode;
  theme?: MarketingTheme;
  /** Leave out when the page already carries MARKETING_CSS. */
  withStyles?: boolean;
  children: ReactNode;
};

/** Wraps components: sets lang, dir, mode and the brand's tokens. */
export function MarketingProvider(p: MarketingProviderProps) {
  const lang = p.lang ?? "en";
  const mode = p.mode ?? "light";
  const dir = marketingDir(lang);
  const vars = marketingThemeVars(p.theme ?? MARKETING_DEFAULT_THEME);
  const value: Ctx = { lang, dir, mode, t: MARKETING_STRINGS[lang] };
  return (
    <MarketingContext.Provider value={value}>
      {p.withStyles === false ? null
        : <style dangerouslySetInnerHTML={{ __html: MARKETING_CSS }} />}
      <div className="mf-root" lang={lang} dir={dir} data-mf-mode={mode}
        style={vars as CSSProperties}>{p.children}</div>
    </MarketingContext.Provider>
  );
}
