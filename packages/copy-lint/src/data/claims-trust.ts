import type { RuleSpec } from "../types";
import { arClaims, arx, enTerms, enx, pat } from "../words";

const PROOF = "needs proof in the claims log, or remove it";

export const compliance: RuleSpec = {
  id: "claim-compliance",
  severity: "error",
  patterns: [
    pat(enTerms(["certified", "certification", "accredited",
      "compliant", "fully licensed", "regulator approved",
      "regulator-approved", "government approved",
      "government-approved", "officially approved"]),
    `compliance or certification claim: ${PROOF}`),
    pat(enx("(?:approved|endorsed|accepted|licensed|regulated|"
      + "authori[sz]ed) by (?:the )?(?:ministry|authority|regulator|"
      + "government|council|department|dha|moh|sca|dfsa|cbuae|tdra|"
      + "ded|dmcc|adgm|difc|dubai municipality|fda)"),
    `regulator or authority claim: ${PROOF}`),
    pat(enx("(?:gdpr|pdpl|hipaa|pci(?: dss)?|iso\\s?\\d{4,5})"
      + "[- ](?:ready|safe|approved)"),
    `compliance claim: ${PROOF}`),
    pat(arClaims(["معتمد", "معتمدة", "حاصل على شهادة",
      "حاصلة على شهادة", "مرخص", "مرخصة", "مطابق للمعايير",
      "مطابقة للمعايير", "متوافق مع", "متوافقة مع",
      "شهادة الأيزو", "بموافقة"]),
    `ادعاء امتثال أو اعتماد: ${PROOF}`),
    pat(arx("(?:معتمد|مرخص|مصرح) من (?:ال)?\\p{L}+"),
      `ادعاء جهة تنظيمية: ${PROOF}`),
  ],
};

export const superlative: RuleSpec = {
  id: "claim-superlative",
  severity: "error",
  patterns: [
    pat(enTerms(["best", "number one", "no. 1", "no 1", "#1",
      "leading", "largest", "biggest", "greatest", "world-class",
      "world class", "unrivalled", "unrivaled", "unmatched",
      "unbeatable", "cheapest", "lowest price", "lowest prices",
      "fastest", "most trusted", "top-rated", "top rated",
      "award-winning", "ultimate", "flawless", "number 1"]),
    `superlative without proof: ${PROOF}`),
    pat(enx("the only (?:\\p{L}+ ){0,3}(?:in|to|that|who|place|one)"),
      `"only" claim: ${PROOF}`),
    pat(enx("the first (?:in|to|and only)"),
      `"first" claim: ${PROOF}`),
    pat(arClaims(["الأفضل", "أفضل", "الأول", "رقم 1", "رقم واحد",
      "الرائد", "الأكبر", "الأضخم", "الوحيد", "الأرخص", "الأسرع",
      "الأقوى", "بلا منافس", "لا يضاهى", "لا تضاهى",
      "عالمي المستوى", "الأكثر ثقة", "الأعلى تقييما"]),
    `صيغة تفضيل بلا دليل: ${PROOF}`),
  ],
};
