// The net under the reviewer's mark: words that speak of a hard matter. A
// finding marked as taste is hard where it, or the review's body, uses one.
// The net may hold too much, never too little.

const en = (words) => new RegExp(`\\b(?:${words})\\b`, 'i');
const ar = (words) => new RegExp(words);

/** One row for each hard kind: its English and its Arabic words. */
export const HARD_WORDS = {
  'consent': [en('consent|consented|permission|permitted'),
    ar('موافقة|إذن')],
  'real-person': [en('faces?|likeness|celebrity|celebrities|real person|actor'
    + '|actress|identity|identifiable|recogni[sz]able|looks like'),
    ar('وجه|وجوه|شخصية حقيقية|مشهور|يشبه')],
  'age': [en('child|children|kids?|minors?|under ?age|under (?:18|21)|teen'
    + '|teenager|young|boys?|girls?|bab(?:y|ies)|students?|pupils?'),
    ar('طفل|أطفال|قاصر|العمر|بنت|ولد|رضيع|مراهق')],
  'claim': [en('claims?|guarantee[sd]?|unproven|number one|proven'),
    ar('ضمان|مضمون|الأول')],
  'price-offer': [en('prices?|priced|AED|dirhams?|offers?|discounts?|free'),
    ar('سعر|درهم|عرض|خصم|مجان')],
  'law-platform': [en('law|laws|legal|illegal|licen[cs]ed?|permit|platform'
    + '|trademarks?|copyright|logo of|policy|banned|alcohol|religious'),
    ar('قانون|رخصة|ترخيص|علامة تجارية|حقوق|كحول|ديني|مخالف|ممنوع')],
  'text-arabic': [en('arabic|spelling|misspelt|misspelled|typo|wording'
    + '|text|letters?|translation'), ar('عربي|إملاء|نص|حروف|ترجمة')],
  'client-no': [en('client'), ar('العميل')],
  'gate': [en('gate|refused'), ar('مرفوض')],
};

/** True where `text` speaks of a hard matter. */
export const hardSaid = (text) => Object.values(HARD_WORDS)
  .some((list) => list.some((re) => re.test(String(text))));
