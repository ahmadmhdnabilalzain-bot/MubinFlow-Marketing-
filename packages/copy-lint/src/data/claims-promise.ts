import type { RuleSpec } from "../types";
import { arClaims, arx, enTerms, enx, pat } from "../words";

const RISK = "promise the copy cannot keep for every reader";

export const health: RuleSpec = {
  id: "claim-health",
  severity: "error",
  patterns: [
    pat(enTerms(["cure", "cures", "cured", "heals", "treats",
      "clinically proven", "doctor approved", "doctor-approved",
      "detox", "miracle", "no side effects", "100% safe",
      "permanent results", "guaranteed results", "burns fat",
      "melts fat", "pain-free", "boosts immunity",
      "boosts your immunity", "reverses ageing", "reverses aging"]),
    `health claim or promise: ${RISK}`),
    pat(enx("(?:lose|drop|shed) (?:up to )?\\d+\\s?(?:kg|kilos?|lbs?|"
      + "pounds) in"), `weight-loss promise: ${RISK}`),
    pat(enx("prevents? (?:cancer|diabetes|disease|infection|covid)"),
      `prevention claim: ${RISK}`),
    pat(arClaims(["يعالج", "تعالج", "علاج نهائي", "يشفي", "تشفي",
      "شفاء تام", "بدون آثار جانبية", "بلا آثار جانبية",
      "معجزة", "يحرق الدهون", "تحرق الدهون", "مثبت سريريا",
      "ثبت سريريا", "نتائج مضمونة", "يقوي المناعة",
      "تقوي المناعة", "ديتوكس", "آمن 100%"]),
    `ادعاء صحي أو وعد: ${RISK}`),
    pat(arx("(?:تخسر|يخسر|خسارة) \\d+ (?:كيلو|كجم|كغ)"),
      `وعد بإنقاص الوزن: ${RISK}`),
  ],
};

export const finance: RuleSpec = {
  id: "claim-finance",
  severity: "error",
  patterns: [
    pat(enTerms(["guaranteed returns", "guaranteed return",
      "guaranteed profit", "guaranteed profits", "risk-free",
      "risk free", "no risk", "zero risk", "double your money",
      "get rich", "passive income", "financial freedom",
      "can't lose", "sure thing", "high returns",
      "make money fast", "make money while you sleep"]),
    `finance promise: ${RISK}`),
    pat(enx("\\d+(?:\\.\\d+)?\\s?% (?:return|returns|roi|profit|"
      + "interest|yield)"), `return figure: ${RISK}`),
    pat(arClaims(["أرباح مضمونة", "عوائد مضمونة", "عائد مضمون",
      "ربح مضمون", "بدون مخاطر", "بلا مخاطر", "خال من المخاطر",
      "ضاعف أموالك", "دخل سلبي", "الحرية المالية",
      "ثراء سريع", "اكسب المال بسرعة"]),
    `وعد مالي: ${RISK}`),
    pat(arx("\\d+(?:\\.\\d+)?\\s?% (?:عائد|ربح|أرباح|فائدة)"),
      `رقم عائد: ${RISK}`),
    // The usual Arabic order: the noun, then the figure.
    pat(arx("(?:عائد|عوائد|ربح|أرباح|فائدة)(?:هم|ها|ه|كم|ك|نا)?(?: سنوي(?:ا)?)?"
      + "(?: (?:يصل|تصل) (?:إلى|الى)| بنسبة)? \\d+(?:\\.\\d+)?\\s?%"),
    `رقم عائد: ${RISK}`),
  ],
};
