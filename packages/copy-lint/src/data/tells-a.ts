import type { RuleSpec } from "../types";
import { arTerms, arx, enTerms, enx, pat } from "../words";

const W = "[\\p{L}\\p{M}]";

export const tellsA: RuleSpec[] = [
  { id: "ai-tell-1", family: 1, severity: "warning", patterns: [
    pat(enTerms(["a testament to", "testament to our", "redefine",
      "redefines", "redefining", "pivotal", "seamless", "seamlessly",
      "game-changer", "game-changing", "cutting-edge", "tapestry",
      "delve", "delves", "delving"]),
    "family 1, importance with nothing behind it"),
    pat(arTerms(["نقلة نوعية", "فريدة من نوعها", "فريد من نوعه",
      "حلول مبتكرة", "تجربة استثنائية", "رحلة استثنائية",
      "يعد من أبرز", "تعد من أبرز"]),
    "family 1، أهمية بلا مضمون"),
  ] },
  { id: "ai-tell-2", family: 2, severity: "warning", patterns: [
    pat(enx("(?:it's|it is) not (?:just|only|merely) [^.!?]{1,40}"
      + "[,;] (?:it's|it is)"), "family 2, arguing with nobody"),
    pat(enx("not (?:just|only|merely) (?:a|an|the) [^.!?,]{1,30}, "
      + "but"), "family 2, arguing with nobody"),
    pat(enx("not because [^.!?]{1,40}\\. because"),
      "family 2, arguing with nobody"),
    pat(enTerms(["the result?", "the best part:", "here's the thing"]),
      "family 2, arguing with nobody"),
    pat(arx(`ليس(?:ت)? مجرد ${W}+(?: ${W}+){0,3}[،,] بل`),
      "family 2، جدال مع لا أحد"),
    pat(arx(`لا يقتصر على [^.؟!]{1,40} فحسب[،,]? بل`),
      "family 2، جدال مع لا أحد"),
    pat(arx("والنتيجة؟"), "family 2، جدال مع لا أحد"),
  ] },
  { id: "ai-tell-3", family: 3, severity: "warning", patterns: [
    pat(enx("no \\p{L}+[.,] no \\p{L}+[.,] (?:and )?no \\p{L}+"),
      "family 3, counting to three"),
    pat(enx("(?<![\\p{L}])\\p{Lu}\\p{L}+\\. \\p{Lu}\\p{L}+\\. "
      + "\\p{Lu}\\p{L}+\\."), "family 3, three one-word sentences"),
    pat(enx("\\p{L}+, \\p{L}+(?:ble|ive|ful|ous|ent|ant|ic|al),? "
      + "and \\p{L}+(?:ble|ive|ful|ous|ent|ant|ic|al)"),
    "family 3, three adjectives"),
    pat(arx(`بلا ${W}+[،,] بلا ${W}+[،,] (?:و)?بلا ${W}+`),
      "family 3، ثلاثة أشياء للإيقاع"),
    pat(arx(`${W}+\\. ${W}+\\. ${W}+\\.`),
      "family 3، ثلاث جمل من كلمة واحدة"),
    pat(arx(`ال${W}+ وال${W}+ وال${W}+`),
      "family 3، ثلاثة أسماء للإيقاع"),
  ] },
  { id: "ai-tell-4", family: 4, severity: "warning", patterns: [
    pat(enTerms(["serves as", "stands as", "boasts", "nestled"]),
      "family 4, dodging the plain verb"),
    pat(enx("plays? an? (?:vital|key|crucial|pivotal|important) "
      + "role"), "family 4, dodging the plain verb"),
    pat(enx(", (?:ensuring|allowing|making|offering|providing|"
      + "creating) (?:that )?(?:every|each|all|you|your)"),
    "family 4, trailing clause that adds nothing"),
    pat(arx("(?:يلعب|تلعب) دور(?:ا|اً)? (?:مهم|محوري|رئيسي|حيوي)"),
      "family 4، فعل أكبر من المعنى"),
    pat(arTerms(["مما يضمن", "مما يمنح", "مما يتيح", "يشكل وجهة"]),
      "family 4، جملة ملحقة بلا مضمون"),
  ] },
  { id: "ai-tell-5", family: 5, severity: "warning", patterns: [
    pat(enx("(?:experts|specialists|doctors) "
      + "(?:agree|say|recommend|confirm)"),
    "family 5, authority on loan"),
    pat(enTerms(["studies show", "research shows", "widely regarded",
      "trusted by thousands", "trusted by millions"]),
    "family 5, authority on loan"),
    pat(arTerms(["يؤكد الخبراء", "أثبتت الدراسات", "تشير الدراسات",
      "يجمع الخبراء", "أجمع الخبراء"]),
    "family 5، سلطة بلا اسم"),
    pat(arx("يثق بنا (?:الآلاف|الملايين)"),
      "family 5، سلطة بلا اسم"),
  ] },
];
