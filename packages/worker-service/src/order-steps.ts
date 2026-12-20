// The website order's steps as the client meets them: who moves each,
// how long an automatic one takes, and what the client is told in plain
// words, in English and in Arabic. Step names are the flow's own
// (tools/visual-flow.mjs `next`); no name or number reaches the client.
export type Words = { en: string; ar: string };

/** Steps only the client (or the owner of our own site) can take. */
export const CLIENT_STEPS: Readonly<Record<string, Words>> = {
  "intake": { en: "tell us about your business in the short chat",
    ar: "أخبرنا عن عملك في المحادثة القصيرة" },
  "logo-job": { en: "approve your logo",
    ar: "اعتمد شعارك" },
  "owner-go": { en: "choose the website concept you like best",
    ar: "اختر تصميم الموقع الذي يعجبك أكثر" },
  "pick": { en: "choose the website concept you like best",
    ar: "اختر تصميم الموقع الذي يعجبك أكثر" },
  "website-motion-choice": { en: "choose how much movement the site has",
    ar: "اختر مقدار الحركة في الموقع" },
  "brief-confirm": { en: "read your brief and confirm it",
    ar: "اقرأ ملخص طلبك وأكّد صحته" },
  "payment": { en: "pay, so the design work can start",
    ar: "أكمل الدفع ليبدأ العمل على التصميم" },
  "approve": { en: "check the site and give your final approval",
    ar: "راجع الموقع واعتمده نهائيًا" },
  "hosting": { en: "share your hosting details so we can publish",
    ar: "شاركنا تفاصيل الاستضافة لننشر الموقع" },
  "launch": { en: "confirm the date you want the site to go live",
    ar: "أكد موعد إطلاق الموقع" },
};

/** Automatic steps: what they make, and days they take. */
export const AUTO_STEPS: Readonly<Record<string, Words & { days: number }>> =
{
  "floor-guidelines": { days: 1, en: "the design groundwork",
    ar: "أساس التصميم" },
  "council-record": { days: 1, en: "the design direction",
    ar: "اتجاه التصميم" },
  "website-concept": { days: 2, en: "your website concepts",
    ar: "تصاميم موقعك" },
  "concept-preview": { days: 1, en: "the concept previews",
    ar: "معاينات التصاميم" },
  "website-concept-pictures": { days: 2, en: "the concept pictures",
    ar: "صور التصاميم" },
  "website-visuals": { days: 2, en: "your site visuals",
    ar: "عناصر موقعك المرئية" },
  "website-design": { days: 2, en: "your site design",
    ar: "تصميم موقعك" },
  "website-motion": { days: 1, en: "the movement on your site",
    ar: "الحركة في موقعك" },
  "website-build": { days: 3, en: "your website",
    ar: "موقعك" },
};

/** Steps that spend on a paid call, held by the spend rule. */
export const PAID_STEPS: readonly string[] = ["council-record",
  "website-concept", "concept-preview", "website-concept-pictures",
  "website-visuals", "website-design", "website-motion", "website-build"];

export const isClientStep = (s: string) => s in CLIENT_STEPS;

/** Days from now until the work in `steps` is done. */
export const daysFor = (steps: readonly string[]): number =>
  steps.reduce((n, s) => n + (AUTO_STEPS[s]?.days ?? 1), 0);

/** The automatic steps of a stretch, up to the client's next move. */
export function stretch(steps: readonly string[]): string[] {
  const out: string[] = [];
  for (const s of steps) { if (isClientStep(s)) break; out.push(s); }
  return out;
}
