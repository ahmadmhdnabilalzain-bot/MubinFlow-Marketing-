import type { TextlintRuleModule } from "@textlint/types";
import type { Hit } from "./doc-checks";

/** One textlint rule from a whole-text check. */
export function docRule(
  checks: ((text: string) => Hit[])[],
): TextlintRuleModule {
  return (context) => {
    const { Syntax, RuleError, report, getSource } = context;
    return {
      [Syntax.Document](node) {
        const text = getSource(node);
        for (const check of checks) {
          for (const h of check(text)) {
            report(node, new RuleError(`${h.why}: "${h.words}"`, {
              index: h.index }));
          }
        }
      },
    };
  };
}
