import type { RuleSpec } from "../types";
import { arTerms, arx, enTerms, enx, pat } from "../words";

const W = "[\\p{L}\\p{M}]";

/** Family 11: filler, hedges and borrowed gravity (warnings). */
export const tellsC: RuleSpec[] = [
  { id: "ai-tell-11", family: 11, severity: "warning", patterns: [
    pat(enTerms(["let's dive", "let us dive", "let's explore",
      "let's unpack", "let's take a look", "without further ado",
      "buckle up", "here's what you need to know",
      "read on to discover"]), "family 11, signposting"),
    pat(enx("in this (?:article|post|guide|blog),? (?:we|i)(?:'ll| will)"),
      "family 11, signposting"),
    pat(enx("(?:could|may|might|can|would) "
      + "(?:potentially|possibly|often|perhaps|generally) "
      + "(?:help|tend|be|lead|improve|reduce|offer)"),
    "family 11, stacked hedge"),
    pat(enTerms(["may often tend to", "could possibly", "might potentially",
      "may potentially", "could potentially", "can potentially"]),
    "family 11, stacked hedge"),
    pat(enTerms(["in order to", "it is important to note that",
      "it's important to note that", "it is worth noting that",
      "it's worth noting that", "due to the fact that",
      "in the event that", "for the purpose of",
      "it should be noted that"]), "family 11, filler phrase"),
    pat(enTerms(["at its core", "at the heart of", "ultimately",
      "the truth is", "what really matters", "when it comes down to it",
      "at the end of the day"]), "family 11, borrowed gravity"),
    pat(enx("from (?:\\p{L}+ ){0,2}\\p{L}+s to (?:\\p{L}+ ){0,2}"
      + "\\p{L}+s(?![\\p{L}\\p{N}])"), "family 11, false range"),
    pat(enTerms(["from sunrise to sunset", "from dawn to dusk",
      "from morning to night"]), "family 11, false range"),
    pat(enx("(?:evolving|ever-changing|changing|digital|competitive|"
      + "dynamic) landscape"), "family 11, empty scenery"),
    pat(enTerms(["realm of", "vibrant ecosystem", "rich ecosystem",
      "journey of discovery"]), "family 11, empty scenery"),
    pat(enx("the future (?:of [^.!?]{1,30} )?(?:is|looks) "
      + "(?:bright|exciting)"), "family 11, upbeat ending"),
    pat(enTerms(["the best is yet to come", "exciting times ahead",
      "the possibilities are endless", "the sky's the limit",
      "stay tuned for more"]), "family 11, upbeat ending"),
    pat(arTerms(["دعونا نستكشف", "دعنا نستكشف", "دعونا نتعرف",
      "دعنا نتعرف", "سنتعرف في هذا المقال", "تابع القراءة"]),
    "family 11، إعلان عما سيأتي"),
    pat(arTerms(["قد يساهم", "قد تساهم", "قد يساعد", "قد تساعد",
      "من الممكن أن يساعد", "من الممكن أن تساعد", "يمكن القول إن",
      "يمكن أن يسهم"]), "family 11، تحوط بلا التزام"),
    pat(arTerms(["للغاية", "بصورة استثنائية", "بدرجة كبيرة جدا"]),
      "family 11، مكثف فارغ"),
    pat(arTerms(["في صميم", "في جوهره", "في نهاية المطاف",
      "الحقيقة هي", "ما يهم حقا"]), "family 11، وقار مستعار"),
    pat(arx(`من ${W}+ إلى ${W}+ مرورا`), "family 11، مدى بلا وسط"),
    pat(arTerms(["في ظل المشهد المتغير", "عالم من الإمكانيات",
      "نظام بيئي متكامل"]), "family 11، ديكور فارغ"),
    pat(arTerms(["المستقبل مشرق", "المستقبل واعد", "والقادم أجمل",
      "الإمكانيات لا حدود لها"]), "family 11، خاتمة متفائلة بلا مضمون"),
  ] },
];
