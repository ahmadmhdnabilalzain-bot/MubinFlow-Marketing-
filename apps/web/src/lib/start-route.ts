// Where the Start button of the main site leads (mubinflow.ae/marketing
// /start). No payment step is on this path.
import { isLocale, type Locale } from "../i18n/config";
import { safePath } from "./safe-path";
import { SERVICE_CHATS } from "./service-chats";

export const CLIENT_HOME = "/client";
/** The service a button names: one with its own chat (LEDGER 4rk,
 * org/service-chats.json), or null. */
export const serviceOf = (raw: string | null | undefined) =>
  SERVICE_CHATS.find((s) => s.id === raw && s.route !== null) ?? null;

/** The language the button names, or null. */
export function startLang(raw: string | null | undefined): Locale | null {
  return isLocale(raw) ? raw : null;
}

/** The app path (the base path is added by redirect()). A person who
 * is signed in goes to their side; anyone else to sign-up, with the
 * place they wanted kept in `next` and the language kept. */
export function startTarget(o: { signedIn: boolean; operator?: boolean;
  /** A member of the agency who is not the owner. */
  team?: boolean;
  lang?: string | null; next?: string | null;
  service?: string | null }): string {
  const lang = startLang(o.lang);
  const service = serviceOf(o.service);
  // the service named is where the person lands: its own chat, unless
  // the button also named a place
  const next = o.next ?? service?.route ?? null;
  if (o.signedIn) {
    const home = o.operator ? "/owner" : o.team ? "/team/queue"
      : safePath(next, CLIENT_HOME);
    return lang ? `${home}${home.includes("?") ? "&" : "?"}lang=${lang}`
      : home;
  }
  const q = new URLSearchParams({ next: safePath(next, CLIENT_HOME) });
  if (lang) q.set("lang", lang);
  return `/sign-up?${q}`;
}

/** The place a sign-up ends in, when it was started for a service: the
 * service's own chat. Any other `next` is not followed there (a new
 * client goes to pay first). */
export function signUpLanding(next: string | null | undefined):
string | null {
  const to = safePath(next, "");
  return SERVICE_CHATS.find((s) => s.route === to)?.route ?? null;
}
