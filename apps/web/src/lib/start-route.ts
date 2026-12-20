// Where the Start button of the main site leads (mubinflow.ae/marketing
// /start). No payment step is on this path.
import { isLocale, type Locale } from "../i18n/config";
import { safePath } from "./safe-path";

export const CLIENT_HOME = "/client";

/** The language the button names, or null. */
export function startLang(raw: string | null | undefined): Locale | null {
  return isLocale(raw) ? raw : null;
}

/** The app path (the base path is added by redirect()). A person who
 * is signed in goes to their side; anyone else to sign-up, with the
 * place they wanted kept in `next` and the language kept. */
export function startTarget(o: { signedIn: boolean; operator?: boolean;
  lang?: string | null | undefined;
  next?: string | null | undefined }): string {
  const lang = startLang(o.lang);
  if (o.signedIn) {
    const home = o.operator ? "/operator" : safePath(o.next, CLIENT_HOME);
    return lang ? `${home}${home.includes("?") ? "&" : "?"}lang=${lang}`
      : home;
  }
  const q = new URLSearchParams({ next: safePath(o.next, CLIENT_HOME) });
  if (lang) q.set("lang", lang);
  return `/sign-up?${q}`;
}
