// site_check at eight widths on the local preview, both languages.
// node --import tsx tools/check8.mjs <base-url>
import { runSiteCheck } from "../../packages/site-check/src/run.ts";

const base = process.argv[2];
const widths = [320, 375, 414, 768, 1024, 1280, 1440, 1920];
for (const [lang, path] of [["en", "/"], ["ar", "/ar/"]]) {
  for (const mode of ["off", "force"]) {
    const url = `${base}${path}?scene=${mode}`;
    try {
      const r = await runSiteCheck({ url, lang, widths, allowLocal: true,
        seconds: 280 });
      const c = r.checks;
      const fails = c.filter((x) => x.status === "FAIL");
      console.log(lang, mode, `pass ${c.filter((x) =>
        x.status === "PASS").length} fail ${fails.length}`);
      for (const f of fails) {
        console.log("  FAIL", f.id, f.never.join(","),
          f.evidence.slice(0, 200));
      }
    } catch (e) { console.log(lang, mode, "ERROR", e.message); }
  }
}
