// Spec to finished HTML and plain text. The email-builder package
// writes the body; this wraps it as a full document with the language
// and direction set, a hidden preheader and the right font stack.
import { renderToStaticMarkup } from "@usewaypoint/email-builder";
import { compile } from "./compile";
import { darkCss } from "./dark";
import { parseEmail, type EmailSpec } from "./spec";
import { tokensFrom, type Tokens } from "./tokens";
import type { Identity } from "@payroll/marketing-brand-kit";

export type Rendered = {
  subject: string; lang: "en" | "ar"; html: string; text: string;
};

const esc = (s: string): string => s.replace(/&/g, "&amp;")
  .replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const HIDE = "display:none;max-height:0;overflow:hidden;opacity:0;" +
  "mso-hide:all;font-size:1px;line-height:1px";

type Hero = Extract<ReturnType<typeof parseEmail>["blocks"][number],
  { type: "hero" }>;
const heroText = (b: Hero): string[] => [
  ...(b.eyebrow ? [b.eyebrow] : []), b.headline,
  ...(b.text ? [b.text] : []),
  ...(b.button ? [`${b.button.text}: ${b.button.url}`] : []), "",
];

function textOf(e: ReturnType<typeof parseEmail>): string {
  const lines: string[] = [e.subject, ""];
  const walk = (b: ReturnType<typeof parseEmail>["blocks"][number]) => {
    if (b.type === "columns") b.columns.flat().forEach(walk);
    else if (b.type === "button") lines.push(`${b.text}: ${b.url}`, "");
    else if (b.type === "image") lines.push(b.alt ? `[${b.alt}]` : "");
    else if (b.type === "footer") lines.push(b.text, b.unsubscribe, "");
    else if (b.type === "hero") lines.push(...heroText(b));
    else if (b.type === "feature") lines.push(b.title, b.text,
      ...(b.link ? [`${b.link.text}: ${b.link.url}`] : []), "");
    else if (b.type === "stats") lines.push(
      ...b.items.map((i) => `${i.value} ${i.label}`), "");
    else if (b.type === "quote") lines.push(b.text,
      ...(b.by ? [b.by] : []), "");
    else if (b.type === "header") lines.push(b.brand, "");
    else if (b.type === "heading" || b.type === "text")
      lines.push(b.text, "");
  };
  e.blocks.forEach(walk);
  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
}

export function renderEmail(
  raw: EmailSpec, identity: Identity, tokens?: Tokens,
): Rendered {
  const e = parseEmail(raw);
  const t = tokens ?? tokensFrom(identity);
  const rtl = e.lang === "ar";
  let body = renderToStaticMarkup(compile(e, t), { rootBlockId: "root" });
  body = body.replace(/^<!DOCTYPE html><html><body>|<\/body><\/html>$/g, "");
  const stack = rtl ? t.arabicStack : t.latinStack;
  body = body.replace(/font-family:.*?;font-size:16px/,
    `font-family:${stack.replace(/'/g, "&#x27;")};font-size:16px`);
  const pre = e.preheader
    ? `<div style="${HIDE}">${esc(e.preheader)}</div>` : "";
  const dir = rtl ? "rtl" : "ltr";
  const html = `<!DOCTYPE html>\n<html lang="${e.lang}" dir="${dir}">` +
    `<head><meta charset="utf-8">` +
    `<meta name="viewport" content="width=device-width,initial-scale=1">` +
    `<meta name="x-apple-disable-message-reformatting">` +
    `<meta name="color-scheme" content="light dark">` +
    `<meta name="supported-color-schemes" content="light dark">` +
    `<style>${darkCss(t)}</style>` +
    `<title>${esc(e.subject)}</title></head>` +
    `<body dir="${dir}" style="margin:0">${pre}${body}</body></html>\n`;
  return { subject: e.subject, lang: e.lang, html, text: textOf(e) };
}
