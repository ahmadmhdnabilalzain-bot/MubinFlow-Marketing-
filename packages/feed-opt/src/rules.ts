import { categoryRuleSchema, type CategoryRule } from "./schema";

/** Starting rules per category. A client's own list replaces these. */
export const DEFAULT_RULES: CategoryRule[] = [
  { category: "apparel", requiredAttributes: ["colour", "size"],
    titleOrder: ["gender", "colour", "size"], bannedInTitle: [] },
  { category: "electronics", requiredAttributes: ["model"],
    titleOrder: ["model", "storage", "colour"], bannedInTitle: [] },
  { category: "beauty", requiredAttributes: ["volume"],
    titleOrder: ["volume", "scent"], bannedInTitle: ["anti-ageing"] },
  { category: "home", requiredAttributes: [],
    titleOrder: ["material", "colour", "size"], bannedInTitle: [] },
  { category: "food", requiredAttributes: ["weight"],
    titleOrder: ["flavour", "weight"], bannedInTitle: ["healthy"] },
].map((r) => categoryRuleSchema.parse(r));

export function ruleFor(
  category: string,
  rules: CategoryRule[] = DEFAULT_RULES,
): CategoryRule | undefined {
  const c = category.toLowerCase();
  return rules.find((r) => r.category === c);
}
