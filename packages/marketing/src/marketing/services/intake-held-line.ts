// A reply that was refused never ends in silence: the client who spoke
// is given this honest line instead, and the record is held.
const ASKS_PRICE = /\b(price|how much|cost)\b|كم|السعر|بكم/i;

const PRICE = {
  en: "No price is set yet, and you will see the price before you pay "
    + "anything. ",
  ar: "لم يُحدَّد السعر بعد، وسترونه قبل أن تدفعوا أي شيء. " };
const NOTED = {
  en: "Thank you, I have your message. Please tell me anything else "
    + "you would like us to know, and we will carry on from there.",
  ar: "شكرًا، وصلتني رسالتكم. أخبرونا بأي شيء آخر تودون أن نعرفه "
    + "ونكمل من هناك." };

export function marketingHeldLine(words: string): string {
  const lang = /[\u0600-\u06FF]/.test(words) ? "ar" : "en";
  return (ASKS_PRICE.test(words) ? PRICE[lang] : "") + NOTED[lang];
}

/** True for the held line, which is never the answer to a message: the
 * record itself says so after a crash, whatever was marked. */
export const marketingIsHeldLine = (text: string) =>
  [PRICE.en + NOTED.en, PRICE.ar + NOTED.ar, NOTED.en, NOTED.ar]
    .includes(text);
