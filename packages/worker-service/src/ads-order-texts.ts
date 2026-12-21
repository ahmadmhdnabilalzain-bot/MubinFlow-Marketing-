// What the client of the ads management service is told, in English and
// in Arabic. Plain sentences: no ids, no rule numbers, no jargon (the
// outbox refuses them). The money is always the client's own, paid to
// the platforms; our fee is never named here (prices are held).
export type Words = { en: string; ar: string };

export const paidAndStarting = (): Words => ({
  en: "Your payment is received. We are setting up your ads service now "
    + "and will ask you to link your own ad accounts.",
  ar: "استلمنا دفعتكم. نجهّز الآن خدمة إعلاناتكم وسنطلب منكم ربط "
    + "حساباتكم الإعلانية الخاصة." });

export const linkAccounts = (links: string[]): Words => ({
  en: "To start, link your own ad accounts with one tap each: "
    + `${links.join(", ")}. We never ask for a password.`,
  ar: "للبدء، اربطوا حساباتكم الإعلانية الخاصة بنقرة واحدة لكل حساب: "
    + `${links.join("، ")}. لا نطلب كلمة مرور أبدًا.` });

export const payFirst = (): Words => ({
  en: "Your ads service starts once the payment is made. Nothing is "
    + "started or spent before then.",
  ar: "تبدأ خدمة الإعلانات بعد إتمام الدفع. لن يبدأ شيء ولن يُصرف شيء "
    + "قبل ذلك." });

export const silenceReminder = (by: string): Words => ({
  en: "Your ads wait for you. If we hear nothing by "
    + `${by} the wording goes ahead as shown. The money is never `
    + "approved this way: you approve it yourself.",
  ar: `إعلاناتكم بانتظاركم. إن لم نسمع منكم قبل ${by} نعتمد الصياغة `
    + "كما عُرضت. أما المبلغ فلا يُعتمد بهذه الطريقة أبدًا: أنتم من "
    + "توافقون عليه." });

export const moneyAsk = (total: number, daily: number): Words => ({
  en: "Your campaigns are built and paused. To start them, sign in and "
    + `approve AED ${total} in all, up to AED ${daily} a day at most `
    + "per platform. It is your own budget, paid to the platforms. "
    + "Nothing is spent until you approve.",
  ar: "حملاتكم جاهزة ومتوقفة. لبدئها سجّلوا الدخول ووافقوا على "
    + `${total} درهم إجمالًا، وبحد أقصى ${daily} درهم يوميًا لكل `
    + "منصة. هذه ميزانيتكم الخاصة وتُدفع للمنصات. لن يُصرف شيء قبل "
    + "موافقتكم." });

export const launched = (total: number): Words => ({
  en: `Your campaigns have started within the AED ${total} you approved. `
    + "They pause by themselves at that amount.",
  ar: `بدأت حملاتكم ضمن المبلغ الذي وافقتم عليه، وقدره ${total} `
    + "درهم. تتوقف تلقائيًا عند هذا المبلغ." });

export const held = (): Words => ({
  en: "We could not finish a step of your ads set-up and are fixing it. "
    + "Nothing is spent beyond what you approved.",
  ar: "لم نتمكن من إتمام خطوة في إعداد إعلاناتكم ونعمل على إصلاحها. "
    + "لن يُصرف شيء يتجاوز ما وافقتم عليه." });

/** A paid order with no form: asked once, so the hold is not silent. */
export const needForm = (): Words => ({
  en: "Your payment is received, but your ads form is not filled in yet. "
    + "Please fill it in, so we can start your ads service.",
  ar: "استلمنا دفعتكم، لكن نموذج إعلاناتكم لم يُملأ بعد. يرجى ملؤه "
    + "حتى نتمكن من بدء خدمة إعلاناتكم." });

const NAME: Record<string, Words> = {
  meta: { en: "Facebook and Instagram", ar: "فيسبوك وإنستغرام" },
  tiktok: { en: "TikTok", ar: "تيك توك" },
  google: { en: "Google", ar: "غوغل" },
  snapchat: { en: "Snapchat", ar: "سناب شات" },
  linkedin: { en: "LinkedIn", ar: "لينكدإن" },
  x: { en: "X", ar: "إكس" },
  pinterest: { en: "Pinterest", ar: "بنترست" } };

/** A linked account that is not the client's own: told at once. */
export const notYours = (platform: string): Words => {
  const n = NAME[platform] ?? { en: platform, ar: platform };
  return {
    en: `The ${n.en} ad account you linked is not one of your own, so `
      + "we have not used it and nothing is started or spent. Please "
      + "link an ad account that belongs to you.",
    ar: `حساب إعلانات ${n.ar} الذي ربطتموه ليس حسابًا خاصًا بكم، لذلك `
      + "لم نستخدمه ولم يبدأ أو يُصرف شيء. يرجى ربط حساب إعلانات يخصكم." };
};
