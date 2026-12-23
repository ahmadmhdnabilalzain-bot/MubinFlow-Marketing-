import { clientLine, shownLang } from "../../../org/client-arabic/lines";
import type { Booking, Kind, Lang, Links, Message } from "./types";
import { clock, parts } from "./uaetime";

const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const MONTH_KEYS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug",
  "sep", "oct", "nov", "dec"];
const say = (key: string, lang: Lang, vars = {}): string =>
  clientLine(`site-booking.${key}`, vars)[lang];

/** "Monday 21 December 2026, 09:00 to 09:30 UAE time". Gregorian, UAE
 * time (UTC+4); digits stay Western, as UAE business writing does. */
export function when(b: { start: number; end: number }, lang: Lang) {
  const p = parts(b.start);
  const day = `${say(DAY_KEYS[p.weekday]!, lang)} ${p.d} `
    + `${say(MONTH_KEYS[p.m - 1]!, lang)} ${p.y}`;
  const span = `${clock(b.start)} - ${clock(b.end)}`;
  return say("when", lang, { day, span });
}

interface Words { subject: string; lead: string; links: string; }

const words = (kind: Kind, lang: Lang): Words => ({
  subject: say(`${kind}Subject`, lang), lead: say(`${kind}Lead`, lang),
  links: kind === "cancelled" ? "" : say(`${kind}Links`, lang),
});

/** The message sent to the person who booked, in their language. */
export function message(
  kind: Kind, b: Booking, links: Links | null, asked: Lang = b.lang,
): Message {
  // the text reads Arabic only once its group is gated (4me), and the
  // message's lang and dir say what the text really is
  const lang = shownLang(asked, "site-booking.hello");
  const w = words(kind, lang);
  const hello = say("hello", lang, { name: b.name });
  const lines = [hello, "", `${w.lead} ${when(b, lang)}`];
  if (links && w.links) {
    lines.push("", w.links, `${say("change", lang)}: ${links.change}`,
      `${say("cancel", lang)}: ${links.cancel}`);
  }
  return {
    lang, dir: lang === "ar" ? "rtl" : "ltr",
    subject: w.subject, body: lines.join("\n"),
  };
}
