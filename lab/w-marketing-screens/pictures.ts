// Our own tea photographs, for the demo tea house: no picture of a
// person, six different ones so a month does not repeat itself.
import path from "node:path";

const LAB = path.resolve(import.meta.dirname, "..");
const KIT = "claude/w-kit-visual/pictures";
const MAIL = "w-motion-email-visual/pics";
const FILES = [`${KIT}/tea-square`, `${KIT}/tea-detail`,
  `${KIT}/tea-wide`, `${MAIL}/tea-hero`, `${MAIL}/tea-pastry`,
  `${MAIL}/tea-room`];

export const picture = (n: number) =>
  path.join(LAB, `${FILES[(n - 1) % FILES.length]}.jpg`);
