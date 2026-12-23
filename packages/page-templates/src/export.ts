import type { MarketingTemplateFile } from "./types";
import { marketingArtBytes } from "./art";
import { MARKETING_BEHAVE } from "./behave";
import { MARKETING_SEND_JS } from "./send-js";
import { marketingHtmlToJsx } from "./jsx";
import { MARKETING_TEMPLATE_CSS, marketingTemplateParts,
  marketingTemplateRender, type MarketingRenderOptions } from "./render";
import { marketingTemplateById } from "./registry";

export type MarketingExportFormat = "html" | "react" | "vite";

const LICENCE = "CC0 1.0: made by MubinFlow, free to use, change and "
  + "ship, with or without credit.\n";
const json = (v: unknown): string => `${JSON.stringify(v, null, 2)}\n`;

/** The exact versions the repository itself builds with. */
export const MARKETING_VITE_VERSIONS = { react: "19.3.1",
  "react-dom": "19.3.1", vite: "8.4.1", typescript: "7.0.2",
  "@types/react": "19.3.3", "@types/react-dom": "19.3.0" };

function varsObject(style: string): string {
  const rows = style.split(";").filter(Boolean).map((d) => {
    const at = d.indexOf(":");
    return `    ${JSON.stringify(d.slice(0, at))}: ${JSON.stringify(
      d.slice(at + 1))},`;
  });
  return `{\n${rows.join("\n")}\n  } as React.CSSProperties`;
}

function component(id: string, o: MarketingRenderOptions): string {
  const p = marketingTemplateParts(id, o);
  return `import { useEffect, useRef } from "react";
import { behave } from "./behave";
import "./template.css";

/** ${marketingTemplateById(id).name}: made by MubinFlow, CC0. */
export default function Template() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => (ref.current ? behave(ref.current) : undefined), []);
  return (
    <div ref={ref} className=${JSON.stringify(p.cls)} dir="${p.dir}"
      lang="${p.lang}" style={${varsObject(p.style)}}>
${marketingHtmlToJsx(p.inner, 6)}
    </div>
  );
}
`;
}

function readme(id: string, what: string): string {
  const d = marketingTemplateById(id);
  return `# ${d.name}\n\n${d.about}\n\n${what}\n\nColours, radius, `
    + `spacing and motion are CSS variables on the \`.mt\` element (see `
    + `settings.json for the values used).\n`;
}

function reactFiles(id: string, o: MarketingRenderOptions,
  dir: string): MarketingTemplateFile[] {
  const p = marketingTemplateParts(id, o);
  const art = p.artId ? ".mt{--art:url(./art.jpg)}\n" : "";
  const files: MarketingTemplateFile[] = [
    { path: `${dir}Template.tsx`, text: component(id, o) },
    { path: `${dir}behave.ts`, text: MARKETING_BEHAVE },
    { path: `${dir}send.js`, text: `export ${MARKETING_SEND_JS}\n` },
    { path: `${dir}send.d.ts`, text: "export function wireForms("
      + "r: HTMLElement): () => void;\n" },
    { path: `${dir}template.css`, text: `body{margin:0}\n${
      MARKETING_TEMPLATE_CSS}${art}` }];
  if (p.artId) files.push({ path: `${dir}art.jpg`, text: "",
    bytes: marketingArtBytes(p.artId) });
  return files;
}

function viteFiles(id: string,
  o: MarketingRenderOptions): MarketingTemplateFile[] {
  const p = marketingTemplateParts(id, o);
  const V = MARKETING_VITE_VERSIONS;
  return [...reactFiles(id, o, "src/"),
    { path: "package.json", text: json({ name: `mubinflow-${id}`,
      private: true, version: "0.0.0", type: "module",
      scripts: { dev: "vite", build: "tsc --noEmit && vite build",
        preview: "vite preview" },
      dependencies: { react: V.react, "react-dom": V["react-dom"] },
      devDependencies: { vite: V.vite, typescript: V.typescript,
        "@types/react": V["@types/react"],
        "@types/react-dom": V["@types/react-dom"] } }) },
    { path: "tsconfig.json", text: json({ compilerOptions: {
      target: "ES2022", module: "ESNext", moduleResolution: "Bundler",
      jsx: "react-jsx", strict: true, noEmit: true, skipLibCheck: true,
      lib: ["ES2022", "DOM"] },
    include: ["src"] }) },
    { path: "index.html", text: `<!doctype html>\n<html lang="${p.lang}" `
      + `dir="${p.dir}">\n<head><meta charset="utf-8">\n<meta `
      + `name="viewport" content="width=device-width,initial-scale=1">\n`
      + `<title>${p.title.replace(/[<>&"]/g, "")}</title></head>\n<body>`
      + `\n<div id="root"></div>\n<script type="module" `
      + `src="/src/main.tsx"></script>\n</body></html>\n` },
    { path: "src/main.tsx", text: `import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import Template from "./Template";

createRoot(document.getElementById("root")!).render(
  <StrictMode><Template /></StrictMode>,
);
` }];
}

/** The files of a download. `html` is one page; `react` is a component
 * folder (Template.tsx, behave.ts, template.css, the picture); `vite`
 * is a whole Vite + React + TypeScript project around the component. */
export function marketingTemplateExport(id: string,
  opts: MarketingRenderOptions = {},
  format: MarketingExportFormat = "html"): MarketingTemplateFile[] {
  const r = marketingTemplateRender(id, opts);
  const settings = { path: "settings.json", text: json(r.settings) };
  const licence = { path: "LICENCE.txt", text: LICENCE };
  if (format === "html") {
    return [{ path: "index.html", text: r.html }, settings,
      { path: "README.md", text: readme(id, "Open index.html.") },
      licence];
  }
  if (format === "react") {
    return [...reactFiles(id, opts, ""), settings,
      { path: "README.md", text: readme(id, "Copy this folder into a "
        + "React 18 or 19 project and render `<Template />`.") }, licence];
  }
  return [...viteFiles(id, opts), settings,
    { path: "README.md", text: readme(id, "`npm install`, then "
      + "`npm run dev`.") }, licence];
}
