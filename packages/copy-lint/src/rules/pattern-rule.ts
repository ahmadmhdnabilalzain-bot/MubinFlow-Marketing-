import type { TextlintRuleModule } from "@textlint/types";
import type { Pattern } from "../types";

/** One textlint rule from a list of patterns; reports every match. */
export function patternRule(patterns: Pattern[]): TextlintRuleModule {
  return (context) => {
    const { Syntax, RuleError, report, getSource } = context;
    return {
      [Syntax.Str](node) {
        const text = getSource(node);
        for (const p of patterns) {
          for (const m of text.matchAll(p.re)) {
            const words = m[0].trim();
            report(node, new RuleError(`${p.why}: "${words}"`, {
              index: m.index ?? 0 }));
          }
        }
      },
    };
  };
}
