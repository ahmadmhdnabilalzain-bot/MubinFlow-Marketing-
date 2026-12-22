// Our own tea photographs, for the demo tea house.
import path from "node:path";

const DIR = path.resolve(import.meta.dirname,
  "../claude/w-kit-visual/pictures");
const NAMES = ["tea-square", "tea-detail", "tea-wide"];

export const picture = (n: number) =>
  path.join(DIR, `${NAMES[(n - 1) % NAMES.length]}.jpg`);
