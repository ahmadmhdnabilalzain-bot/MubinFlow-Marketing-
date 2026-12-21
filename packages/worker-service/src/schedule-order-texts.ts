// What the client of the scheduling and campaigns service is told, in
// English and in Arabic. Plain sentences: no ids, no rule numbers, no
// jargon (the outbox refuses them). Dates are Gulf dates (YYYY-MM-DD).
export type Words = { en: string; ar: string };

export const linkAccounts = (links: string[]): Words => ({
  en: "To start, link your own accounts with one tap each: "
    + `${links.join(", ")}. We only ask for the right to post.`,
  ar: "للبدء، اربطوا حساباتكم الخاصة بنقرة واحدة لكل حساب: "
    + `${links.join("، ")}. نطلب فقط صلاحية النشر.` });

export const payFirst = (): Words => ({
  en: "Your scheduling service starts once the payment is made. Nothing "
    + "is posted before then.",
  ar: "تبدأ خدمة الجدولة بعد إتمام الدفع. لن يُنشر شيء قبل ذلك." });

export const calendarReady = (n: number, first: string): Words => ({
  en: `Your posting calendar is ready: ${n} posts, the first on ${first}. `
    + "Each one goes out only after you approve it.",
  ar: `جدول النشر جاهز: ${n} منشورات، أولها بتاريخ ${first}. `
    + "لا يُنشر أي منها إلا بعد موافقتكم." });

export const silenceReminder = (id: string, by: string): Words => ({
  en: `The post "${id}" waits for you. If we hear nothing by ${by} it `
    + "goes out as approved. Sign in to approve it or ask for a change.",
  ar: `المنشور «${id}» بانتظاركم. إن لم نسمع منكم قبل ${by} `
    + "فسيُنشر كما هو. ادخلوا للموافقة أو لطلب تعديل." });

export const posted = (id: string, when: string): Words => ({
  en: `The post "${id}" is scheduled for ${when} (Gulf time) on your `
    + "own account.",
  ar: `المنشور «${id}» مجدول في ${when} (بتوقيت الخليج) على حسابكم.` });

export const held = (id: string, why: string): Words => ({
  en: `The post "${id}" was not sent: ${why}. We are fixing it.`,
  ar: `لم يُرسل المنشور «${id}»: ${why}. نعمل على إصلاحه.` });

export const campaignAsk = (aed: number, days: number): Words => ({
  en: `We suggest boosting one post for ${days} days at AED ${aed} a day, `
    + "from your own ad account. Nothing is spent until you approve it.",
  ar: `نقترح الترويج لمنشور واحد لمدة ${days} أيام بمبلغ ${aed} درهمًا `
    + "يوميًا من حسابكم الإعلاني. لن يُصرف شيء قبل موافقتكم." });

export const campaignNear = (spent: number, total: number): Words => ({
  en: `Your campaign has used AED ${spent} of the AED ${total} you `
    + "approved. It stops at the full amount.",
  ar: `استهلكت حملتكم ${spent} درهمًا من أصل ${total} درهمًا وافقتم عليها. `
    + "ستتوقف عند المبلغ كاملًا." });

export const campaignStopped = (total: number): Words => ({
  en: `Your campaign reached the AED ${total} you approved and was paused.`,
  ar: `بلغت حملتكم المبلغ الذي وافقتم عليه، وهو ${total} درهمًا، `
    + "وأُوقفت." });

type Range = { from: string; to: string };
type Figures = { reach: number; engagements: number; posts: number;
  reachChange: number | null };

export const report = (g: Range, r: Figures): Words => {
  const en = r.reachChange === null
    ? "there is no earlier period to compare with"
    : `reach changed by ${r.reachChange} per cent against the period `
      + "before we started";
  const ar = r.reachChange === null ? "لا توجد فترة سابقة للمقارنة"
    : `تغيّر الوصول بنسبة ${r.reachChange} بالمئة مقارنة بالفترة التي `
      + "سبقت بدايتنا";
  return {
    en: `Your report for ${g.from} to ${g.to}: ${r.posts} posts, `
      + `reach ${r.reach}, ${r.engagements} engagements; ${en}.`,
    ar: `تقريركم عن الفترة من ${g.from} إلى ${g.to}: ${r.posts} منشورات، `
      + `الوصول ${r.reach}، ${r.engagements} تفاعلًا؛ ${ar}.` };
};

export const paidAndStarting = (): Words => ({
  en: "Your payment is received. We are setting up your posting calendar "
    + "now and will ask you to link your accounts.",
  ar: "وصلنا دفعكم. نجهّز الآن جدول النشر وسنطلب منكم ربط حساباتكم." });

export const paidAndWaiting = (): Words => ({
  en: "Your payment is received. Your scheduling service starts as soon "
    + "as the connection to your accounts is ready; we will tell you.",
  ar: "وصلنا دفعكم. تبدأ خدمة الجدولة فور جاهزية الاتصال بحساباتكم، "
    + "وسنخبركم." });
