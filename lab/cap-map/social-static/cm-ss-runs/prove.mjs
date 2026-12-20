// Live proof for cm-ss-runs (T11): a post and a carousel cover with all
// four headline runs, English and Arabic, on three families, through
// the real renderSet. Writes the PNGs and run.txt (the overflow report).
// Run: node --import tsx lab/cap-map/social-static/cm-ss-runs/prove.mjs
import fs from "node:fs";
import { marketingRenderSet } from
  "../../../../packages/social-templates/src/index.ts";

const out = new URL("./out/", import.meta.url).pathname;
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
const brand = { name: "Khaleej Bites", handle: "@khaleejbites.ae",
  colours: { ground: "#fbf4e8", ink: "#2a1b12", accent: "#c4541a" } };
const COPY = {
  en: [{ headline: "Fresh *luqaimat*, **every** ==Friday== ~tonight~",
    kicker: "Dubai Marina", body: "Hot from the pan, dusted with sugar.",
    cta: "Order today" },
  { headline: "Pair them with **cardamom** coffee",
    body: "A classic *Gulf* pairing." },
  { headline: "Order for ==Ramadan==", cta: "Message us" }],
  ar: [{ headline: "لقيمات *طازجة* **كل** ==جمعة== ~الليلة~",
    kicker: "دبي مارينا", body: "ساخنة من المقلاة ومزينة بالسكر.",
    cta: "اطلب اليوم" },
  { headline: "قدّمها مع قهوة **الهيل**",
    body: "ثنائي *خليجي* كلاسيكي." },
  { headline: "اطلب لشهر ==رمضان==", cta: "راسلنا" }],
};
const log = [];
for (const family of ["hearth", "poster", "statement"]) {
  for (const lang of ["en", "ar"]) {
    for (const kind of ["post", "carousel"]) {
      const slides = (kind === "post" ? COPY[lang].slice(0, 1) : COPY[lang])
        .map((copy) => ({ copy }));
      const dir = `${out}${family}-${lang}-${kind}`;
      const r = await marketingRenderSet({ kind, shape: "4:5", lang, brand,
        family, proof: true, slides }, dir, { ext: "png", allowSpill: true });
      for (const [i, x] of r.entries()) {
        log.push(`${family} ${lang} ${kind} slide ${i + 1}: `
          + `${x.width}x${x.height} overflow=${JSON.stringify(x.overflow)}`);
      }
    }
  }
}
const bad = log.filter((l) => !l.endsWith("overflow=[]"));
log.push(bad.length ? `OVERFLOW in ${bad.length} slide(s)`
  : `all ${log.length} slides: overflow report empty`);
fs.writeFileSync(`${out}run.txt`, log.join("\n") + "\n");
console.log(log.join("\n"));
process.exitCode = bad.length ? 1 : 0;
