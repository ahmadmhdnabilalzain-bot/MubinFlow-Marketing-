// A soft 404: a page that says it is missing but answers 200 (so
// search engines keep it), or one with almost nothing on it.
import type { Facts } from "./types";

const SAYS = new RegExp("(page|content|article|product)?\\s*(not found|"
  + "does(n't| not) exist|no longer (available|exists?)|can(not|'t) be "
  + "found|404|nothing (found|here)|غير موجود|لم يتم العثور|"
  + "لا توجد صفحة|الصفحة المطلوبة)", "i");
const THIN = 120;

/** Why a page that answered 200 looks like a missing page, or null. */
export function soft404(f: Facts, isHome = false): string | null {
  if (f.status !== 200) return null;
  const head = `${f.title ?? ""} ${f.h1[0] ?? ""}`;
  if (SAYS.test(head)) return "title or heading says it is not found";
  if (!isHome && f.textLength < THIN && f.links.length < 3
    && f.formCount === 0) return `only ${f.textLength} characters of text`;
  return null;
}

/** A path no site should have: a 200 here means every address "works". */
export const probePath = (): string =>
  `/audit-probe-${Math.random().toString(36).slice(2, 10)}-none`;
