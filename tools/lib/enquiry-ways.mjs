// Where the client said enquiries must arrive (website intake, the
// `enquiries` answer). A valid e-mail address named there is where the
// forms' mail goes; a named WhatsApp number is the site's button. With
// no address the mail goes to the account's e-mail.
import { intakeFile } from './need-sources.mjs';

const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+/;
const WHATSAPP = /whats\s?app|wa\.me|واتس\s?اب/i;
const PHONE = /(\+|\b00)?\d[\d\s().-]{6,}\d/g;

/** A UAE number as wa.me takes it (971...), or null. */
function uae(run) {
  const d = run.replace(/\D/g, '').replace(/^00/, '');
  const n = /^0\d{8,9}$/.test(d) ? `971${d.slice(1)}` : d;
  return /^971[2-9]\d{7,8}$/.test(n) ? n : null;
}

/** { email, whatsapp } named in the client's words; null: not named. */
export function enquiryWays(words) {
  const t = String(words ?? '');
  const email = EMAIL.exec(t)?.[0].toLowerCase() ?? null;
  const rest = t.replace(EMAIL, ' ');
  const whatsapp = WHATSAPP.test(rest)
    ? (rest.match(PHONE) ?? []).map(uae).find(Boolean) ?? null : null;
  return { email, whatsapp };
}

/** The same, read from the order's signed intake. */
export function enquiryWaysOf(order) {
  const i = intakeFile(order);
  const v = i?.floor?.enquiries?.value ?? i?.enquiries;
  return enquiryWays(typeof v === 'string' ? v : v?.value);
}

const LINK = /(?:wa\.me\/|api\.whatsapp\.com\/send\?phone=)\+?(\d+)/g;

/** What a built page lacks of the client's named WhatsApp button. */
export function buttonFaults(html, number) {
  if (!number) return [];
  const found = [...html.matchAll(LINK)].map((m) => m[1]);
  const other = found.filter((n) => n !== number);
  return [...(found.includes(number) ? [] : ['the client named a WhatsApp '
    + `number: the page needs a button to https://wa.me/${number}`]),
  ...other.map((n) => `a WhatsApp link to ${n}, not the number the client `
    + `named (${number})`)];
}

/** Said to the builder, when a number is named. */
export const buttonNote = (number) => (number ? '\n\nThe client named a '
  + 'WhatsApp number for enquiries: every page carries a button that '
  + `links to https://wa.me/${number} and no other WhatsApp number.` : '');
