// The four PDFs of the live run, and the lines of each part (from the
// HTML itself) for the page check. Fictitious client, test address.
// Usage: node --import tsx lab/w-make-hosting/build.mjs
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { marketingHostingPack } from "../../packages/domain-connect/src/hosting";
import { maskedPictures }
  from "../../packages/domain-connect/src/guide-pictures";
import { printPdf } from "../../tools/lib/guide-media.mjs";

const font = "data:font/woff2;base64," + readFileSync("skills/web-developer/"
  + "templates/spatial-starter/public/fonts/arabic-variable.woff2")
  .toString("base64");
const runs = [["etisalat", "e& (Etisalat)", "cpanel"],
  ["du", "du", "cpanel"], ["cloudflare", "Cloudflare", "cloudflare-pages"],
  ["aeserver", "AEserver", "cpanel"]];
const text = (h) => h.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&")
  .replace(/&quot;/g, "\"").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
for (const [name, company, files] of runs) {
  const dir = `lab/w-make-hosting/pdf/${name}`;
  mkdirSync(dir, { recursive: true });
  const i = { client: "Al Noor Tailors", domain: "alnoortailors.ae", company,
    files, zip: "website.zip", ip: "192.0.2.10" };
  for (const lang of ["en", "ar"]) {
    const r = marketingHostingPack(i, lang,
      { pictures: maskedPictures(), draft: true, font });
    if (!r.ok) throw new Error(r.refusal);
    const suffix = r.draft ? "-draft" : "";
    await printPdf(r.html, `${dir}/hosting-${lang}${suffix}.pdf`);
    if (lang !== "en") continue;
    const parts = [...r.html.matchAll(/<section[^>]*>([\s\S]*?)<\/section>/g)]
      .map(([, s]) => ({ title: text(s.match(/<\/span>([\s\S]*?)<\/h2>/)[1]),
        lines: [...s.matchAll(/<li>[\s\S]*?<p>([\s\S]*?)<\/p>/g)]
          .map((m) => text(m[1])) }));
    writeFileSync(`${dir}/parts.json`, JSON.stringify(parts, null, 1));
  }
  console.log(dir);
}
