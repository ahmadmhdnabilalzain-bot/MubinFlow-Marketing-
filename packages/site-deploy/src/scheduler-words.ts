// What the client reads from the order rules (LEDGER 4rg, 4rh, 4rm):
// plain words in English and in formal Arabic. No ids, no jargon.
type Note = { en: string; ar: string };

export const OWES_WORDS: Note = { en: "reply to our last question",
  ar: "الرد على سؤالنا الأخير" };

export const NOTES = {
  nudge: (owes: Note): Note => ({
    en: `A reminder from us: to carry on with your order we need you to ${
      owes.en}. We will remind you once a day until you do.`,
    ar: `تذكير منا: لنواصل العمل على طلبك نحتاج منك ${owes.ar}. سنذكّرك `
      + "مرة كل يوم إلى أن يتم ذلك." }),
  closed: { en: "Your order is now closed: we have not heard from you "
    + "for 30 days since you paid. As the terms say, there is no refund. "
    + "To go ahead, please place a new order.",
  ar: "تم إغلاق طلبك: لم نتلقَّ ردًّا منك منذ 30 يومًا من تاريخ الدفع. "
    + "وكما تنص الشروط، لا يوجد استرداد للمبلغ. للمتابعة، يرجى تقديم "
    + "طلب جديد." } as Note,
  issue: (link?: string): Note => ({
    en: "You have used both rounds of changes and we have not received "
      + "your approval. What exactly is the issue? Please reply and tell "
      + "us. A senior member of our team will read your answer."
      + (link ? ` You can also write to us here: ${link}` : ""),
    ar: "لقد استخدمتَ جولتَي التعديل ولم يصلنا اعتمادك. ما المشكلة "
      + "بالتحديد؟ نرجو أن تردّ علينا وتخبرنا بها. سيقرأ ردَّك أحد كبار "
      + "العاملين في فريقنا."
      + (link ? ` ويمكنك أيضًا مراسلتنا من هنا: ${link}` : "") }),
};
