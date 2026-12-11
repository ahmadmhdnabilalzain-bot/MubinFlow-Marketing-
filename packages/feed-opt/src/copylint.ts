import { lintCopy } from "@payroll/marketing-copy-lint";
import type { Finding, Lang } from "./schema";

/**
 * copy-lint's findings in this package's shape. Its banned list in
 * `banned.ts` stays beside it as an extra floor.
 */
export async function copyLint(
  text: string,
  lang: Lang,
  proven: string[] = [],
): Promise<Finding[]> {
  const res = await lintCopy(text, { proven });
  return res.findings.map((f) => ({
    code: f.rule,
    lang,
    words: f.words,
    message: f.message,
  }));
}
