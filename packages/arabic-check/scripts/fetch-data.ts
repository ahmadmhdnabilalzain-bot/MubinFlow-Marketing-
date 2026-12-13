import { fetchOcrData, LANGS, langPath } from "../src/data";
import { statSync } from "node:fs";

await fetchOcrData();
for (const l of LANGS) {
  console.log(`${l}: ${statSync(langPath(l)).size} bytes (Apache-2.0)`);
}
