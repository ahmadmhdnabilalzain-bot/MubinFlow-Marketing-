import type { RuleSpec } from "../types";
import { arTerms, arx, enTerms, enx, pat } from "../words";

const W = "[\\p{L}\\p{M}]";

export const tellsB: RuleSpec[] = [
  { id: "ai-tell-6", family: 6, severity: "warning", patterns: [
    pat(enx("in today's (?:fast-paced |digital |modern )?world"),
      "family 6, stock opener"),
    pat(enTerms(["are you looking for", "say goodbye to",
      "look no further", "welcome to the world of"]),
    "family 6, stock opener"),
    pat(enx("whether you're (?:a|an) [^.!?]{1,40} or (?:a|an)"),
      "family 6, stock opener"),
    pat(enTerms(["in conclusion", "don't miss out",
      "because you deserve the best", "your journey begins here"]),
    "family 6, stock closer"),
    pat(arTerms(["في عالم اليوم", "في عالمنا المتسارع",
      "هل تبحث عن"]), "family 6، افتتاحية جاهزة"),
    pat(arx(`سواء كنت [^.؟!]{1,40} أو ${W}+`),
      "family 6، افتتاحية جاهزة"),
    pat(arTerms(["في الختام", "لا تفوت الفرصة", "لأنك تستحق الأفضل"]),
      "family 6، خاتمة جاهزة"),
  ] },
  { id: "ai-tell-8", family: 8, severity: "warning", patterns: [
    pat(enTerms(["you'll love", "you will love", "we are thrilled",
      "get ready", "prepare to be"]), "family 8, feeling named"),
    pat(enx("(?:we're|we are) (?:so )?(?:excited|thrilled|delighted)"
      + " to"), "family 8, feeling named"),
    pat(enx("ready to (?:transform|elevate|unlock|discover|take)"),
      "family 8, question for hype"),
    pat(arTerms(["ستعشق", "هل أنت مستعد", "يسعدنا أن نعلن",
      "يسرنا أن نعلن", "نحن متحمسون"]), "family 8، شعور مسمى"),
  ] },
  { id: "ai-tell-9", family: 9, severity: "error", patterns: [
    pat(enx("certainly[!,]"), "family 9, talking to the asker"),
    pat(enx("here(?: is|'s) (?:your|the|a) "
      + "(?:caption|text|copy|post|draft|headline)"),
    "family 9, talking to the asker"),
    pat(enTerms(["i hope this helps", "as an ai", "word count",
      "lorem ipsum"]), "family 9, talking to the asker"),
    pat(enx("let me know if you"), "family 9, talking to the asker"),
    pat(arx("بالتأكيد[!،]"), "family 9، كلام موجه لطالب النص"),
    pat(arx("إليك (?:النص|الوصف|التعليق|المنشور)"),
      "family 9، كلام موجه لطالب النص"),
    pat(arTerms(["آمل أن يكون", "أتمنى أن يكون هذا مفيدا",
      "كنموذج لغوي"]), "family 9، كلام موجه لطالب النص"),
    pat(/\[[^\]\n]{2,60}\]/gu, "family 9, bracketed gap left in"),
  ] },
  { id: "ai-tell-10", family: 10, severity: "warning", patterns: [
    pat(arx(`(?<!${W})تم (?:ال)?${W}+`),
      "family 10، مبني للمجهول بفعل مساعد"),
    pat(arx(`(?<!${W})قم ب${W}+`), "family 10، قم بـ مترجمة"),
    pat(arx("من قبل"), "family 10، من قِبل مترجمة"),
    pat(arx(`بشكل ${W}+`), "family 10، ظرف بشكل"),
    pat(arTerms(["في نهاية اليوم", "المستوى التالي"]),
      "family 10، تعبير منقول"),
    pat(/(?<=[ء-ي][ً-ٟ]*)[,;?]/gu,
      "family 10, Latin punctuation inside Arabic"),
  ] },
];
