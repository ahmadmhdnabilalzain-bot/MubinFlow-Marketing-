// Where the Start button of the main site leads (mubinflow.ae/marketing
// /start). No payment step is on this path.
import { isLocale, type Locale } from "../i18n/config";
import { safePath } from "./safe-path";

export const CLIENT_HOME = "/client";
/** The services, each with its own chat (LEDGER 4rk). */
export const SERVICE_IDS = ["website", "logo", "social-content", "seo-geo",
  "social-campaigns"] as const;
export const serviceOf = (raw: string | null | undefined) =>
  SERVICE_IDS.find((s) => s === raw) ?? null;

/** The language the button names, or null. */
export function startLang(raw: string | null | undefined): Locale | null {
  return isLocale(raw) ? raw : null;
}

/** The app path (the base path is added by redirect()). A person who
 * is signed in goes to their side; anyone else to sign-up, with the
 * place they wanted kept in `next` and the language kept. */
export function startTarget(o: { signedIn: boolean; operator?: boolean;
  lang?: string | null; next?: string | null;
  service?: string | null }): string {
  const lang = startLang(o.lang);
  const service = serviceOf(o.service);
  if (o.signedIn) {
    const home = o.operator ? "/operator" : safePath(o.next, CLIENT_HOME);
    const q = [lang && `lang=${lang}`, service && `service=${service}`]
      .filter(Boolean).join("&");
    return q ? `${home}${home.includes("?") ? "&" : "?"}${q}` : home;
  }
  const q = new URLSearchParams({ next: safePath(o.next, CLIENT_HOME) });
  if (lang) q.set("lang", lang);
  if (service) q.set("service", service);
  return `/sign-up?${q}`;
}
