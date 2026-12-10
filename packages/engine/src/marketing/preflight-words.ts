// Word lists for the pre-flight gates, English and Arabic, each entry
// with its source. Sources are pages of skills/compliance (sources.md
// ids S11, S12, S18, S35, S73, retrieved 6 Dec 2026) and the pages in
// docs/research/local-reads.md (read 11 Dec 2026): the UAE advertiser
// permit pages and Executive Regulation Art. 33, Meta Health and
// wellness and Prohibited commercial practices. "house rule" marks a
// word we hold on judgement, with no page behind it. A list is a
// prompt for a person, never a ruling that a word is unlawful.
import type { MarketingPreflightTerm as T } from "./preflight-common";

const G = "S18 Advertising Guide: no exaggeration or exclusiveness";
const H = "house rule: skills/compliance/comparative-and-endorsements.md s2";
const META_H = "Meta Health and wellness (local-reads s3)";
const META_P = "Meta Prohibited commercial practices (local-reads s3)";
const A33 = "Executive Regulation Art. 33 item 10 (local-reads s8.2)";
const en = (term: string, topic: string, source: string): T =>
  ({ term, lang: "en", topic, source });
const ar = (term: string, topic: string, source: string): T =>
  ({ term, lang: "ar", topic, source });

/** Superlatives and rank words: a claim needing a substantiation record. */
export const MARKETING_SUPERLATIVES: readonly T[] = [
  en("best", "superlative", G), en("the best", "superlative", G),
  en("number one", "superlative", H), en("no 1", "superlative", H),
  en("number 1", "superlative", H), en("leading", "superlative", G),
  en("only", "superlative", G), en("first", "superlative", H),
  en("cheapest", "superlative", G), en("fastest", "superlative", G),
  en("unbeatable", "superlative", G), en("guaranteed", "guarantee", H),
  en("world class", "superlative", G), en("no 1 in", "superlative", H),
  ar("الأفضل", "superlative", G), ar("افضل", "superlative", G),
  ar("رقم واحد", "superlative", H), ar("الأول", "superlative", H),
  ar("رقم 1", "superlative", H), ar("الوحيد", "superlative", G),
  ar("الأرخص", "superlative", G), ar("الأسرع", "superlative", G),
  ar("لا يقبل المنافسة", "superlative", G), ar("مضمون", "guarantee", H),
];

/** Words that compare with a named or unnamed rival. */
export const MARKETING_COMPARATIVES: readonly T[] = [
  en("better than", "comparative", G), en("beats", "comparative", G),
  en("unlike other", "comparative", G), en("than the rest", "comparative", G),
  ar("أفضل من", "comparative", G), ar("خلافا للآخرين", "comparative", G),
];

/** Health words: need evidence, and approval for a health advert. */
export const MARKETING_HEALTH: readonly T[] = [
  en("cure", "health", META_H), en("cures", "health", META_H),
  en("treat", "health", A33), en("treats", "health", A33),
  en("heal", "health", A33), en("prevents", "health", A33),
  en("detox", "health", A33), en("lose weight", "health", META_H),
  en("weight loss", "health", META_H), en("fat burning", "health", META_H),
  en("clinically proven", "health", A33), en("immunity", "health", A33),
  en("anti ageing", "health", A33), en("doctor recommended", "health", A33),
  en("miracle", "health", META_H),
  ar("شفاء", "health", META_H), ar("علاج", "health", A33),
  ar("يعالج", "health", A33), ar("يشفي", "health", META_H),
  ar("انقاص الوزن", "health", META_H), ar("خسارة الوزن", "health", META_H),
  ar("حرق الدهون", "health", META_H), ar("مثبت سريريا", "health", A33),
  ar("تعزيز المناعة", "health", A33), ar("معجزة", "health", META_H),
];

/** Finance words: need evidence, and approval for a finance advert. */
export const MARKETING_FINANCE: readonly T[] = [
  en("returns", "finance", A33), en("investment", "finance", A33),
  en("invest", "finance", A33), en("profit", "finance", A33),
  en("passive income", "finance", A33), en("loan", "finance", A33),
  en("interest rate", "finance", A33), en("trading", "finance", A33),
  ar("عوائد", "finance", A33), ar("استثمار", "finance", A33),
  ar("أرباح", "finance", A33), ar("دخل سلبي", "finance", A33),
  ar("قرض", "finance", A33), ar("تداول", "finance", A33),
];

/** Words a person must decide on: evidence cannot clear them. */
export const MARKETING_NO_EVIDENCE: readonly T[] = [
  en("guaranteed returns", "finance-guarantee", META_P),
  en("guaranteed profit", "finance-guarantee", META_P),
  en("risk free", "finance-guarantee", META_P),
  en("double your money", "finance-guarantee", META_P),
  en("cure cancer", "health-incurable", META_H),
  en("cure diabetes", "health-incurable", META_H),
  en("cures diabetes", "health-incurable", META_H),
  en("cures cancer", "health-incurable", META_H),
  ar("عوائد مضمونة", "finance-guarantee", META_P),
  ar("أرباح مضمونة", "finance-guarantee", META_P),
  ar("بدون مخاطر", "finance-guarantee", META_P),
  ar("يعالج السرطان", "health-incurable", META_H),
  ar("علاج السكري", "health-incurable", META_H),
];
