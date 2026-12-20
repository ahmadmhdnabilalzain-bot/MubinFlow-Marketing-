import type { Booking, Kind, Lang, Links, Message } from "./types";
import { clock, parts } from "./uaetime";

const DAYS: Record<Lang, string[]> = {
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday",
    "Saturday"],
  ar: ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة",
    "السبت"],
};

const MONTHS: Record<Lang, string[]> = {
  en: ["January", "February", "March", "April", "May", "June", "July",
    "August", "September", "October", "November", "December"],
  ar: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو",
    "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
};

/** "Monday 21 December 2026, 09:00 to 09:30 UAE time". Gregorian, UAE
 * time (UTC+4); digits stay Western, as UAE business writing does. */
export function when(b: { start: number; end: number }, lang: Lang) {
  const p = parts(b.start);
  const day = `${DAYS[lang][p.weekday]} ${p.d} ${MONTHS[lang][p.m - 1]} ${p.y}`;
  const span = `${clock(b.start)} - ${clock(b.end)}`;
  return lang === "en"
    ? `${day}, ${span} UAE time (UTC+4)`
    : `${day}، ${span} بتوقيت الإمارات (UTC+4)`;
}

interface Words { subject: string; lead: string; links: string; }

const EN: Record<Kind, Words> = {
  confirmed: { subject: "Your booking is confirmed",
    lead: "Your booking is confirmed for", links: "Need a different time?" },
  changed: { subject: "Your booking has moved",
    lead: "Your booking has moved to", links: "Need another change?" },
  cancelled: { subject: "Your booking is cancelled",
    lead: "Your booking is cancelled. It was set for", links: "" },
  held: { subject: "We have your request",
    lead: "We hold this time for you, and will confirm it shortly:",
    links: "You can already change or cancel it:" },
};

const AR: Record<Kind, Words> = {
  confirmed: { subject: "تم تأكيد حجزك",
    lead: "تم تأكيد حجزك يوم", links: "هل تحتاج إلى موعد آخر؟" },
  changed: { subject: "تم نقل حجزك",
    lead: "تم نقل حجزك إلى يوم", links: "هل تحتاج إلى تغيير آخر؟" },
  cancelled: { subject: "تم إلغاء حجزك",
    lead: "تم إلغاء حجزك. كان الموعد يوم", links: "" },
  held: { subject: "استلمنا طلبك",
    lead: "نحجز لك هذا الموعد وسنؤكده قريباً:",
    links: "يمكنك تغيير الموعد أو إلغاؤه من الآن:" },
};

const LINK: Record<Lang, [string, string]> = {
  en: ["Change", "Cancel"], ar: ["تغيير الموعد", "إلغاء الموعد"],
};

/** The message sent to the person who booked, in their language. */
export function message(
  kind: Kind, b: Booking, links: Links | null, lang: Lang = b.lang,
): Message {
  const w = (lang === "en" ? EN : AR)[kind];
  const hello = lang === "en" ? `Hello ${b.name},` : `مرحباً ${b.name}،`;
  const lines = [hello, "", `${w.lead} ${when(b, lang)}`];
  if (links && w.links) {
    lines.push("", w.links, `${LINK[lang][0]}: ${links.change}`,
      `${LINK[lang][1]}: ${links.cancel}`);
  }
  return {
    lang, dir: lang === "ar" ? "rtl" : "ltr",
    subject: w.subject, body: lines.join("\n"),
  };
}
