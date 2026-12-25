// Where the client said enquiries must go (website intake): a field
// each for the receiving e-mail, the WhatsApp number and the phone for
// calls, already one value apiece. A value counts only when it stands
// in the list the client confirmed. With no e-mail the forms' mail goes
// to the account's.
import { intakeFile } from './need-sources.mjs';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const digits = (s) => s.replace(/\D/g, '');

/** The confirmed value of a field, or null: unset, "none" or unseen. */
function confirmed(i, field, shape, spelt) {
  const v = i?.floor?.[field]?.value;
  if (!i?.clientConfirmedAt || typeof v !== 'string' || !shape.test(v)) {
    return null;
  }
  const seen = (i.deliverables?.list ?? []).some((l) =>
    spelt(l).includes(spelt(v).replace(/^971/, '')));
  return seen ? v : null;
}

/** A line's digits, so a number reads the same spaced or with 0. */
const numberText = (s) => digits(String(s).replace(/\(0\)/g, ''));

export function enquiryWaysOf(order) {
  const i = intakeFile(order);
  const phone = (f) => {
    const v = confirmed(i, f, /^\+?\d{6,15}$/, numberText);
    return v && digits(v);
  };
  return { email: confirmed(i, 'enquiryEmail', EMAIL,
    (s) => String(s).toLowerCase()),
  whatsapp: phone('enquiryWhatsapp'), phone: phone('callPhone') };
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
