// Number words are figures (FIX-ADS-DECISIONS f): "fifty" and خمسين in
// a reply are judged like 50. The values are read from a text already
// made plain (`plain` in ads-reply-rules: no marks, one alef, ة as ه).
// "one" and واحد are left out (they are also "someone"), and a day name
// such as الاثنين is not a figure: only the bare word is read.
const EN: Record<string, number> = { zero: 0, two: 2, three: 3, four: 4,
  five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11,
  twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16,
  seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30,
  forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90,
  hundred: 100, thousand: 1000, million: 1000000, dozen: 12 };

const AR: Record<string, number> = { اثنين: 2, اثنان: 2, اثنتين: 2,
  ثلاث: 3, ثلاثه: 3, اربع: 4, اربعه: 4, خمس: 5, خمسه: 5, ست: 6, سته: 6,
  سبع: 7, سبعه: 7, ثمان: 8, ثماني: 8, ثمانيه: 8, تسع: 9, تسعه: 9,
  عشر: 10, عشره: 10, احدعشر: 11, عشرين: 20, عشرون: 20, ثلاثين: 30,
  ثلاثون: 30, اربعين: 40, اربعون: 40, خمسين: 50, خمسون: 50, ستين: 60,
  ستون: 60, سبعين: 70, سبعون: 70, ثمانين: 80, ثمانون: 80, تسعين: 90,
  تسعون: 90, ميه: 100, مايه: 100, مئه: 100, مائه: 100, ميتين: 200,
  مئتين: 200, مائتين: 200, الف: 1000, الفين: 2000, مليون: 1000000 };

/** The values of the number words in a plain text, as strings (so they
 * meet the digits of the same text in one set). */
export function numberWords(plainText: string): string[] {
  const out: string[] = [];
  for (const raw of plainText.split(/[^\p{L}\p{N}]+/u)) {
    if (!raw) continue;
    const w = raw.replace(/^و(?=.{3,})/u, "");
    const v = EN[raw] ?? AR[raw] ?? AR[w];
    if (v !== undefined) out.push(String(v));
  }
  return out;
}
