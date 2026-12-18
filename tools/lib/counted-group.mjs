// A counted group ("Six sector products (coming soon)") names no
// product, so no concept can name them (mistake am-13). Same rule as
// packages/contract/src/marketing-counted-group.ts; a test holds the
// two equal. Used by the intake gate.
const COUNT = '\\d+|one|two|three|four|five|six|seven|eight|nine|ten|'
  + 'eleven|twelve|several|many|some|a few';
const GROUP = 'products?|services?|lines|modules|offers|packages|sectors|'
  + 'brands|plans|tiers|ranges|categories|items|solutions|verticals';
const COUNTED = new RegExp(`^\\s*(${COUNT})\\s+(?:[\\w&-]+\\s+){0,3}`
  + `(${GROUP})\\b`, 'i');

/** Whether a line counts a group without naming each member. */
export const isCountedGroup = (line) => COUNTED.test(String(line))
  && !/:\s*\S+/.test(String(line));

const asLines = (v) => (Array.isArray(v) ? v : v ? [v] : []).map((x) =>
  (typeof x === 'string' ? x : x?.product)).filter((x) => typeof x
  === 'string');

/** The refusals for a counted group in the service lines or hero stock
 * of a signed intake, each asking for the names. */
export function countedGroupProblems(s) {
  const homes = [s?.brief, s?.brief?.snapshot, s?.brief?.offerAndSalesProcess,
    ...Object.values(s?.floor ?? {}).map((f) => ({ serviceLines:
      f?.value }))];
  const out = [];
  for (const h of homes) {
    for (const key of ['serviceLines', 'heroStock']) {
      for (const line of asLines(h?.[key])) {
        if (isCountedGroup(line)) out.push(`${key} "${line.slice(0, 60)}"`
          + ' counts a group without naming each one: ask the client '
          + 'for the names before the brief is signed');
      }
    }
  }
  return out;
}
