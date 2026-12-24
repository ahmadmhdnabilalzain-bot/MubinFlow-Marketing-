// What a walk may press and where it may go. A walk looks: it never
// signs in, never submits, never sends, buys, books, deletes or
// messages, and never leaves the hosts the client gave.

/** A control's words that mean an act, in English and Arabic. */
const WORDS = ["delete", "remove", "buy", "pay", "checkout", "check out",
  "order now", "place order", "book", "reserve", "send", "submit",
  "subscribe", "unsubscribe", "sign in", "sign up", "sign out", "log in",
  "log out", "login", "logout", "signin", "signup", "register",
  "confirm", "cancel", "message", "call us", "whatsapp", "add to cart",
  "add to basket", "download", "install", "share", "like", "follow",
  "report", "apply", "enrol", "donate", "continue with", "accept all",
  "start free", "start trial", "get started"];
const ARABIC = ["حذف", "مسح", "شراء", "اشتر", "ادفع", "الدفع",
  "احجز", "حجز", "أرسل", "ارسل", "إرسال", "ارسال", "اشترك",
  "تسجيل", "سجل", "دخول", "خروج", "تأكيد", "إلغاء", "الغاء",
  "رسالة", "اتصل", "أضف", "اضف", "تحميل", "تنزيل", "مشاركة",
  "متابعة", "قدّم", "تبرع"];
const escaped = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const ENGLISH = new RegExp(`(^|[^a-z])(${WORDS.map(escaped).join("|")})`
  + "($|[^a-z])", "i");
const ARAB = new RegExp(ARABIC.join("|"));

/** Path words of an address that does something when only opened. */
const PATH = new RegExp("(^|[/_.?&=-])(delete|remove|destroy|buy|pay|"
  + "checkout|logout|signout|unsubscribe|subscribe|order|book|send|"
  + "confirm|cancel|cart|add)($|[/_.?&=-])", "i");

export const actWords = (label: string): boolean =>
  ENGLISH.test(label) || ARAB.test(label);

export const actPath = (address: string): boolean => {
  const u = new URL(address);
  return PATH.test(u.pathname + u.search);
};

export type Control = { n: number; tag: string; role: string;
  type: string; label: string; href: string; inForm: boolean;
  options: string[] };

/** Why an address may not be opened, or null. */
export function addressRefusal(address: string, hosts: readonly string[]):
  string | null {
  let u: URL;
  try { u = new URL(address); } catch { return "not an address"; }
  if (u.protocol !== "http:" && u.protocol !== "https:") {
    return `a ${u.protocol} link is not opened`;
  }
  if (!hosts.includes(u.hostname.toLowerCase())) {
    return `${u.hostname} is not one of the client's hosts`;
  }
  return actPath(address) ? "the address does an act when opened" : null;
}

const NEVER_INPUT = new Set(["password", "text", "email", "tel", "number",
  "search", "file", "submit", "image", "reset", "hidden", "date",
  "datetime-local", "time", "url"]);

/** Why a control may not be pressed or chosen, or null. */
export function pressRefusal(c: Control, hosts: readonly string[]):
  string | null {
  if (c.tag === "textarea"
    || (c.tag === "input" && NEVER_INPUT.has(c.type))) {
    return "a walk never types or submits";
  }
  if (actWords(c.label)) return `"${c.label}" would do something, not show`;
  if (c.tag === "button" && c.inForm && c.type !== "button") {
    return "a button inside a form would submit it";
  }
  if (c.href) return addressRefusal(c.href, hosts);
  return null;
}
