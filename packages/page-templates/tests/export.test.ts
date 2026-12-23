// The React and Vite exports: the JSX compiles and renders the same
// words as the HTML page; the project files are whole and pinned.
import { afterAll, describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { transform } from "esbuild";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { MARKETING_TEMPLATES, MARKETING_VITE_VERSIONS,
  marketingHtmlToJsx, marketingTemplateExport,
  marketingTemplateRender } from "../src/index";

const text = (html: string): string => html.replace(/<style[\s\S]*?<\/style>/g,
  "").replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ")
  .replace(/&#(39|x27);/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();

const dir = fs.mkdtempSync(path.join(__dirname, "tmp-"));
afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));

async function load(id: string, lang: "en" | "ar") {
  const files = marketingTemplateExport(id,
    { preview: true, settings: { lang } }, "react");
  const send = files.find((f) => f.path === "send.js")!.text;
  const tsx = files.find((f) => f.path === "Template.tsx")!.text;
  const behave = files.find((f) => f.path === "behave.ts")!.text;
  const sub = path.join(dir, `${id}-${lang}`);
  fs.mkdirSync(sub, { recursive: true });
  const js = (await transform(tsx, { loader: "tsx", jsx: "automatic",
    format: "esm" })).code.replace('import "./template.css";', "");
  fs.writeFileSync(path.join(sub, "Template.mjs"),
    js.replace('"./behave"', '"./behave.mjs"'));
  fs.writeFileSync(path.join(sub, "send.mjs"), send);
  fs.writeFileSync(path.join(sub, "behave.mjs"),
    (await transform(behave, { loader: "ts", format: "esm" })).code
      .replace('"./send"', '"./send.mjs"'));
  return (await import(path.join(sub, "Template.mjs"))).default;
}

describe("react export", () => {
  for (const t of MARKETING_TEMPLATES) {
    it(`${t.id}: compiles, renders the words of the html page`, async () => {
      for (const lang of ["en", "ar"] as const) {
        const Template = await load(t.id, lang);
        const jsx = text(renderToStaticMarkup(createElement(Template)));
        const html = text(marketingTemplateRender(t.id,
          { preview: true, settings: { lang } }).body);
        expect(jsx).toBe(html);
      }
    });
  }
});

describe("jsx conversion", () => {
  it("renames, styles, closes void tags and guards braces", () => {
    const j = marketingHtmlToJsx('<div class="a" style="--c:3;'
      + 'margin-top:2px"><input name="n" autocomplete="x"><svg '
      + 'stroke-width="2"/>{x}</div>');
    expect(j).toContain('className="a"');
    expect(j).toContain('{{ "--c": "3", marginTop: "2px" }}');
    expect(j).toContain('<input name="n" autoComplete="x" />');
    expect(j).toContain('strokeWidth="2"');
    expect(j).toContain('{"{"}x{"}"}');
  });
  it("refuses a handler it does not know and unbalanced markup", () => {
    expect(() => marketingHtmlToJsx('<form onsubmit="x()">')).toThrow();
    expect(() => marketingHtmlToJsx("<div>")).toThrow(/balanced/);
  });
});

describe("vite export", () => {
  const files = marketingTemplateExport("store-front",
    { preview: true }, "vite");
  const by = (p: string) => files.find((f) => f.path === p)!;
  it("is a whole project", () => {
    for (const p of ["package.json", "tsconfig.json", "index.html",
      "src/main.tsx", "src/Template.tsx", "src/behave.ts",
      "src/template.css", "src/art.jpg", "settings.json", "README.md",
      "LICENCE.txt"]) expect(by(p), p).toBeTruthy();
  });
  it("pins the versions the repository builds with", () => {
    const pkg = JSON.parse(by("package.json").text);
    expect({ ...pkg.dependencies, ...pkg.devDependencies })
      .toEqual(MARKETING_VITE_VERSIONS);
    expect(pkg.scripts.build).toContain("vite build");
  });
  it("every pin is a version the repository lockfile holds", () => {
    const lock = fs.readFileSync(path.join(__dirname,
      "../../../pnpm-lock.yaml"), "utf8");
    for (const [n, v] of Object.entries(MARKETING_VITE_VERSIONS)) {
      expect(lock, `${n}@${v}`).toContain(`${n}@${v}`);
    }
  });
  it("carries the picture as bytes and points the css at it", () => {
    expect(by("src/art.jpg").bytes!.length).toBeGreaterThan(10_000);
    expect(by("src/template.css").text).toContain("url(./art.jpg)");
    expect(by("src/main.tsx").text).toContain("./Template");
  });
  it("the html export holds the picture inline, no network", () => {
    const h = marketingTemplateExport("store-front",
      { preview: true })[0]!.text;
    expect(h).toContain("--art:url(data:image/jpeg;base64,");
    expect(h).not.toMatch(/https?:\/\//);
  });
});
