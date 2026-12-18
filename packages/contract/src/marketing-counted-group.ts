// A counted group ("Six sector products (coming soon)") names no
// product, so no page or concept can name them (mistake am-13). The
// client brief names each one. The rule lives at the gates that make
// and sign documents (tools/lib/counted-group.mjs: the intake gate and
// the make gate), never in a schema: a schema replays stored orders,
// and a rule tightened today must not break a record signed earlier.
// A test holds the two copies of the pattern equal.
const COUNT = "\\d+|one|two|three|four|five|six|seven|eight|nine|ten|"
  + "eleven|twelve|several|many|some|a few";
const GROUP = "products?|services?|lines|modules|offers|packages|sectors|"
  + "brands|plans|tiers|ranges|categories|items|solutions|verticals";
const COUNTED = new RegExp(`^\\s*(${COUNT})\\s+(?:[\\w&-]+\\s+){0,3}`
  + `(${GROUP})\\b`, "i");

/** Whether a line counts a group without naming each member. A line
 * that lists its members after a colon is a named list. */
export function isCountedGroup(line: string): boolean {
  return COUNTED.test(line) && !/:\s*\S+/.test(line);
}
