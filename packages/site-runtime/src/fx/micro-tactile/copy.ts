// The words the five controls speak, in English and in Arabic (UAE).
// Each is read out by a screen reader, so none relies on a picture.
export type Lang = "en" | "ar";

export interface Copy {
  holdHint: (seconds: number) => string;
  holdDone: string;
  holdCancel: string;
  slideHint: string;
  slideDone: string;
  switchOn: string;
  switchOff: string;
  scrubHint: string;
}

const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const arabic = (n: number): string =>
  String(n).replace(/\d/g, (d) => AR_DIGITS[Number(d)]!);

export const COPY: Record<Lang, Copy> = {
  en: {
    holdHint: (s) => `Hold Enter or press and hold for ${s} seconds`,
    holdDone: "Confirmed",
    holdCancel: "Cancelled, hold for longer",
    slideHint: "Use the arrow keys to slide to the end",
    slideDone: "Confirmed",
    switchOn: "On",
    switchOff: "Off",
    scrubHint: "Drag, use the arrow keys, or type a number",
  },
  ar: {
    holdHint: (s) => `اضغط باستمرار لمدة ${arabic(s)} ثوانٍ`,
    holdDone: "تم التأكيد",
    holdCancel: "تم الإلغاء، اضغط لفترة أطول",
    slideHint: "استخدم مفاتيح الأسهم للوصول إلى النهاية",
    slideDone: "تم التأكيد",
    switchOn: "مفعّل",
    switchOff: "متوقف",
    scrubHint: "اسحب أو استخدم مفاتيح الأسهم أو اكتب رقماً",
  },
};
