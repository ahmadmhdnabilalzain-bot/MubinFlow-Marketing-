// A markdown twin of a page: the same content as plain markdown at a
// predictable address (`/about` gives `/about.md`), for agents that
// fetch text. Method after dodopayments/dualmark (Apache-2.0); the
// code is our own. The twin carries only what the page shows: no
// scripts, menus, forms or hidden text.
import { parseHTML } from "linkedom";

const DROP = "script,style,noscript,nav,footer,aside,form,iframe,svg,"
  + "template,[hidden],[aria-hidden='true']";

/** Where the markdown twin of an address lives. */
export function twinPath(url: string): string {
  const u = new URL(url);
  const p = u.pathname;
  const base = p.endsWith("/") ? p + "index" : p.replace(/\.html?$/, "");
  return `${base}.md`;
}

type Node = ChildNode & { tagName?: string; textContent: string | null };

function inline(n: Node, base: string): string {
  if (n.nodeType === 3) return (n.textContent ?? "").replace(/\s+/g, " ");
  if (n.nodeType !== 1) return "";
  const el = n as unknown as Element;
  const t = el.tagName.toLowerCase();
  const inner = [...el.childNodes].map((c) => inline(c as Node, base))
    .join("");
  if (t === "a") {
    const href = el.getAttribute("href");
    if (href === null || inner.trim() === "") return inner;
    return `[${inner.trim()}](${new URL(href, base).href})`;
  }
  if (t === "strong" || t === "b") return `**${inner.trim()}**`;
  if (t === "em" || t === "i") return `*${inner.trim()}*`;
  if (t === "code") return `\`${inner}\``;
  if (t === "br") return "\n";
  if (t === "img") return el.getAttribute("alt")?.trim() ?? "";
  return inner;
}

function block(el: Element, base: string, out: string[]): void {
  const t = el.tagName.toLowerCase();
  const text = () => inline(el as unknown as Node, base)
    .replace(/[ \t]+/g, " ").trim();
  const h = /^h([1-6])$/.exec(t);
  if (h !== null) { out.push(`${"#".repeat(Number(h[1]))} ${text()}`); }
  else if (t === "p") { if (text() !== "") out.push(text()); }
  else if (t === "blockquote") out.push(`> ${text()}`);
  else if (t === "ul" || t === "ol") {
    const items = [...el.children].filter((c) => c.tagName === "LI");
    out.push(items.map((li, k) => `${t === "ol" ? `${k + 1}.` : "-"} `
      + inline(li as unknown as Node, base).replace(/\s+/g, " ").trim())
      .join("\n"));
  } else if (t === "table") {
    const rows = [...el.querySelectorAll("tr")].map((r) =>
      [...r.children].map((c) => inline(c as unknown as Node, base)
        .replace(/\s+/g, " ").replace(/\|/g, "/").trim()));
    if (rows.length > 0) out.push(table(rows));
  } else for (const c of el.children) block(c, base, out);
}

function table(rows: string[][]): string {
  const line = (r: string[]) => `| ${r.join(" | ")} |`;
  const head = rows[0]!;
  return [line(head), line(head.map(() => "---")),
    ...rows.slice(1).map(line)].join("\n");
}

/** The markdown of one page. `url` resolves links and heads the twin. */
export function toMarkdown(html: string, url: string): string {
  const { document } = parseHTML(html);
  for (const n of [...document.querySelectorAll(DROP)]) n.remove();
  const root = document.querySelector("main") ?? document.querySelector(
    "article") ?? document.body;
  const out: string[] = [];
  const title = document.querySelector("title")?.textContent?.trim();
  if (root !== null) block(root, url, out);
  if (title && !out.some((l) => l.startsWith("# "))) {
    out.unshift(`# ${title}`);
  }
  return out.join("\n\n") + `\n\nSource: ${url}\n`;
}
