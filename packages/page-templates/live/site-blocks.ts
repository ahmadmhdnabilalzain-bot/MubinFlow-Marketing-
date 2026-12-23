// Live run: one site built through the page-templates render with all
// four blocks (form, booking, blog, shop), English and Arabic, served
// from this machine and judged by the site's own checks (site-check,
// real Chromium). It prints paths and check results only, no opinion.
import fs from "node:fs";
import path from "node:path";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { runSiteCheck } from "@payroll/marketing-site-check";
import { marketingLayoutFor, marketingTemplateRender } from "../src/index";
import { site } from "../tests/site-kit";

const ROOT = path.resolve(import.meta.dirname, "../../..");
const OUT = path.join(ROOT, "lab/w-site-blocks");
const NEEDS = { enquiries: true, appointments: true, articles: true,
  selling: true };
const TEMPLATE = "clinic-families";
const lines: string[] = [
  `w-site-blocks live run, ${new Date().toISOString().slice(0, 10)}: `
  + "page-templates render, real Chromium via packages/site-check",
  `template ${TEMPLATE}, layout: `
  + marketingLayoutFor(TEMPLATE, NEEDS).join(" > "), ""];

const pages = new Map<string, string>();
for (const lang of ["en", "ar"] as const) {
  const opts = { preview: true, settings: { lang } };
  const built = marketingTemplateRender(TEMPLATE, { settings: { lang },
    blocks: marketingLayoutFor(TEMPLATE, NEEDS), site: site(lang) });
  const plain = marketingTemplateRender(TEMPLATE, opts);
  for (const [k, r] of [["built", built], ["plain", plain]] as const) {
    const file = path.join(OUT, lang, `${k}.html`);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, r.html);
    pages.set(`/${lang}/${k}`, r.html);
    lines.push(`${k} ${path.relative(ROOT, file)} (${r.html.length} `
      + `bytes, dir=${lang === "ar" ? "rtl" : "ltr"})`);
  }
}
const srv = createServer((q, s) => {
  s.setHeader("content-type", "text/html");
  s.end(pages.get(q.url ?? "") ?? "");
});
await new Promise<void>((ok) => srv.listen(0, "127.0.0.1", ok));
const base = `http://127.0.0.1:${(srv.address() as AddressInfo).port}`;
const bad = new Set<string>();
for (const lang of ["en", "ar"] as const) {
  for (const k of ["plain", "built"] as const) {
    lines.push("", `== /${lang}/${k} (widths 375, 768, 1440)`);
    const r = await runSiteCheck({ url: `${base}/${lang}/${k}`, lang,
      widths: [375, 768, 1440], allowLocal: true, seconds: 240 });
    for (const c of r.checks) {
      if (c.status === "FAIL") bad.add(`${lang}/${k}/${c.id}`);
      lines.push(`${c.status} ${c.id} never=${(c.never ?? []).join(",")}`
        + ` :: ${c.evidence}`);
    }
    for (const n of r.notes) lines.push(`note: ${n}`);
    lines.push(`pictures: ${r.pictures.map((p) => p.width).join(",")}`);
  }
}
srv.close();
const only = [...bad].filter((x) => x.includes("/built/")
  && !bad.has(x.replace("/built/", "/plain/")));
lines.push("", "== checks that fail with the blocks and not without",
  only.length ? only.join("\n") : "none");
lines.push(`failed (plain + built): ${bad.size}`);
fs.writeFileSync(path.join(ROOT, "docs/verification/w-site-blocks.txt"),
  lines.join("\n") + "\n");
console.log(lines.join("\n"));
