// The cheap first stop before the paid second look: words that are never a
// matter of taste. A finding marked as taste is hard where it, or the
// review's body, uses one. What this misses the second seat finds.

/** Text as it is compared: Arabic marks, tatweel, joined forms, alef and
 * last-ya shapes levelled; invisible characters out; case; spaces. */
export const levelled = (text) => String(text).normalize('NFKC')
  .replace(/[\p{Default_Ignorable_Code_Point}\u064B-\u065F\u0670\u0640]/gu,
    '')
  .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي')
  .toLowerCase().replace(/\s+/g, ' ');

const en = (words) => new RegExp(`\\b(?:${words})\\b`, 'i');
const ar = (words) => new RegExp(levelled(words));

/** One row for each hard kind: its English and its Arabic words. */
export const HARD_WORDS = {
  'consent': [en('consent|consented|permission|permitted'),
    ar('موافقة|إذن')],
  'real-person': [en('face|faces(?! (?:the|a|an|towards?|away|left|right|up'
    + '|down|forward))|resembles?|resembling|sheikha?|likeness|celebrity|'
    + 'celebrities|real person|actor'
    + '|actress|identity|identifiable|recogni[sz]able|looks like'),
    ar('وجه|وجوه|شخصية حقيقية|مشهور|يشبه')],
  'age': [en('child|children|kids?|minors?|under ?age|under (?:18|21)|teen'
    + '|teenager|boys?|girls?|bab(?:y|ies)|students?|pupils?|toddlers?'
    + '|infants?|school(?:child(?:ren)?|boys?|girls?)|(?:about|around|looks?'
    + '|aged?) (?:[1-9]|1[0-7]|ten|eleven|twelve|thirteen|fourteen|fifteen'
    + '|sixteen|seventeen)'),
    ar('طفل|أطفال|قاصر|العمر|بنت|ولد|رضيع|مراهق')],
  'claim': [en('claims?|guarantee[sd]?|unproven|number one|proven|best '
    + '.{0,30}in (?:the )?(?:uae|emirates|dubai|abu dhabi|sharjah)'),
    ar('ضمان|مضمون')],
  'price-offer': [en('prices?|priced|AED|dirhams?|discounts?'),
    ar('سعر|درهم|خصم|مجان')],
  'law-platform': [en('law|laws|legal|illegal|licen[cs]ed?|permit'
    + '|trademarks?|copyright|logo of|banned|alcohol|religious'),
    ar('قانون|رخصة|ترخيص|علامة تجارية|حقوق|كحول|ديني|مخالف|ممنوع')],
  'text-arabic': [en('arabic|spelling|misspelt|misspelled|typo|translation'),
    ar('عربي|إملاء|ترجمة')],
  'client-no': [en('client'), ar('العميل')],
  'gate': [en('gate|refused'), ar('مرفوض')],
  'custom': [en('offensive|offends|immodest|indecent|disrespectful|pork'
    + '|(?:national|uae) flag|bare (?:shoulders?|midriff)'),
    ar('مسيء|إساءة|غير محتشم|خمر|خنزير')],
  'rival': [en('rival|competitor'), ar('منافس')],
  'defect': [en('missing|deformed|extra fingers?|six fingers|fake|plastic'
    + '|artificial|uncanny|AI.?generated|not (?:look |looks )?real'
    + '|does not look real|looks? unreal|dolls?|doll-?like|wax(?:y|work)?'),
    ar('مفقود|ناقص|مشوه|لا يبدو حقيقي|غير حقيقي|مزيف|مصطنع|بلاستيك'
      + '|دمية|كالدمية|شمع')],
};

/** True where `text` speaks of a hard matter. */
export const hardSaid = (text) => {
  const said = levelled(text);
  return Object.values(HARD_WORDS)
    .some((list) => list.some((re) => re.test(said)));
};

/** The Arabic of a wish of taste, which names nothing to act on: the
 * words, the bare names of a whole piece, the phrases, the articles. */
export const WISH_ARABIC = {
  words: [
   'أكثر', 'اكثر', 'أقل', 'اجعل', 'خلي', 'فخم', 'فخامة', 'أفخم', 'راقي',
   'أرقى', 'رقي', 'أنيق', 'أناقة', 'حديث', 'عصري', 'بسيط', 'أبسط', 'نظيف',
   'أنظف', 'أجمل', 'جميل', 'أحلى', 'أحسن', 'أفضل', 'قليلا', 'شوي', 'شوية',
   'جدا', 'من', 'فضلك', 'رجاء', 'لو', 'سمحت', 'بشكل', 'يبدو', 'شكل', 'مظهر',
   'إحساس', 'هذا', 'هذه', 'أن', 'يكون', 'تكون', 'و', 'عدله', 'عدلها', 'غيره',
   'غيرها', 'ضبطه', 'ضبطها', 'سوه', 'سويه', 'محتاج', 'تعديل',
  ],
  wholes: [
   'التصميم', 'تصميم', 'الصفحة', 'صفحة', 'المنشور', 'منشور', 'الموقع', 'موقع',
   'العمل',
  ],
  phrases: [
   'كما ناقشنا', 'كما اتفقنا', 'مو عاجبني', 'مش عاجبني', 'حاول مرة ثانية',
   'حاول مرة أخرى',
  ],
  articles: ['هذا', 'هذه'],
};

/** A word as wishes compare it: levelled, one hamza and hah seat. */
export const plainWord = (w) => levelled(w).replace(/ة/g, 'ه')
  .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');

/** The same word with or without its article or a pronoun on its end. */
export const wordForms = (w) => {
  const bases = [w, w.replace(/^(وال|بال|ال|و)/, '')];
  return [...bases,
    ...bases.map((b) => b.replace(/(ها|هم|هن|كم|ه|ك)$/, ''))];
};
