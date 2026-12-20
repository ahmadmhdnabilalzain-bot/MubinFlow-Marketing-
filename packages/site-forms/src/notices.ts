// What the visitor is told, in each language. Plain words: no code, no
// provider name, nothing from the enquiry.
import type { Lang } from "./spec";

export type Notice = "received" | "no-consent" | "invalid" | "spam"
  | "held" | "wrong-form";

const T: Record<Notice, Record<Lang, string>> = {
  received: { en: "Thank you. We have your message and will reply "
    + "soon.", ar: "شكرًا لك. وصلتنا رسالتك وسنرد عليك قريبًا." },
  "no-consent": { en: "Please tick the box to agree before sending.",
    ar: "يرجى وضع علامة في المربع للموافقة قبل الإرسال." },
  invalid: { en: "Some details are missing or not valid. Please "
    + "check them and send again.", ar: "بعض البيانات ناقصة أو غير "
    + "صحيحة. يرجى مراجعتها ثم الإرسال مرة أخرى." },
  spam: { en: "We could not accept this message.",
    ar: "تعذّر قبول هذه الرسالة." },
  held: { en: "We could not pass your message on just now. Please send "
    + "it again in a few minutes.", ar: "تعذّر إيصال رسالتك الآن. "
    + "يرجى إرسالها مرة أخرى بعد دقائق." },
  "wrong-form": { en: "This form is not available.",
    ar: "هذا النموذج غير متاح." },
};

export const notice = (n: Notice, lang: Lang): string => T[n][lang];
