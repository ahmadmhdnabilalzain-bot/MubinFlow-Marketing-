// Run under tsx, not vitest: outlines one Latin and one Arabic word.
import { outlineText } from "../../src/text";

const latin = await outlineText("noto-sans-bold", "Mubin", 100);
const arabic = await outlineText("noto-kufi-arabic-bold", "مبين", 100);
console.log(JSON.stringify({ latin: latin.width, arabic: arabic.width,
  joined: arabic.contextual, d: latin.d.length > 10 && arabic.d.length > 10 }));
