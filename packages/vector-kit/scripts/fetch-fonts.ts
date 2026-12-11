import { SOURCES, ensureFont } from "../src/fonts";

for (const s of SOURCES) {
  const buf = await ensureFont(s.id);
  console.log(`${s.id}: ${buf.length} bytes (${s.licence})`);
}
