// Our own markup, turned into JSX. The markup is the library's, so a
// small tokeniser is enough: it handles every shape the blocks write
// and throws on one it does not know.
const VOID = new Set(["input", "br", "hr", "img", "meta", "link"]);
const RENAME: Record<string, string> = { class: "className",
  for: "htmlFor", autocomplete: "autoComplete", tabindex: "tabIndex",
  maxlength: "maxLength" };
const TOKEN = /<!--[\s\S]*?-->|<\/?[a-zA-Z][^>]*>|[^<]+/g;
const ATTR = /([^\s=/>]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;

const camel = (s: string): string => s.replace(/-([a-z])/g,
  (_, c: string) => c.toUpperCase());

function styleObject(css: string): string {
  const parts = css.split(";").map((d) => d.trim()).filter(Boolean)
    .map((d) => {
      const at = d.indexOf(":");
      if (at < 0) throw new Error(`bad style: ${css}`);
      const k = d.slice(0, at).trim(); const v = d.slice(at + 1).trim();
      const key = k.startsWith("--") ? JSON.stringify(k) : camel(k);
      return `${key}: ${JSON.stringify(v)}`;
    });
  return `{{ ${parts.join(", ")} }}`;
}

function attr(name: string, value: string | undefined): string {
  if (name === "style") return `style=${styleObject(value ?? "")}`;
  // no handler is turned into code: behave.ts wires the forms
  if (/^on/i.test(name)) throw new Error("unknown handler");
  const n = RENAME[name] ?? (/^(aria|data)-/.test(name) ? name
    : camel(name));
  if (value === undefined) return n;
  if (value.includes("{") || value.includes("}")) {
    return `${n}={${JSON.stringify(value)}}`;
  }
  return `${n}=${JSON.stringify(value).replace(/\\"/g, "&quot;")}`;
}

function openTag(raw: string): string {
  const m = /^<([a-zA-Z][a-zA-Z0-9]*)([\s\S]*?)(\/?)>$/.exec(raw);
  if (!m) throw new Error(`bad tag: ${raw}`);
  const name = m[1] as string;
  const attrs = [...(m[2] ?? "").matchAll(ATTR)].map((a) =>
    attr(a[1] as string, a[2] ?? a[3] ?? a[4]));
  const close = m[3] === "/" || VOID.has(name) ? " /" : "";
  return `<${[name, ...attrs].join(" ")}${close}>`;
}

/** The markup as JSX, one tag per line, indented by `indent` spaces. */
export function marketingHtmlToJsx(html: string, indent = 0): string {
  const out: string[] = []; let depth = 0;
  const pad = () => " ".repeat(indent + depth * 2);
  for (const tok of html.match(TOKEN) ?? []) {
    if (tok.startsWith("<!--")) continue;
    if (tok.startsWith("</")) { depth--; out.push(`${pad()}${tok}`); }
    else if (tok.startsWith("<")) {
      const t = openTag(tok);
      out.push(`${pad()}${t}`);
      if (!t.endsWith("/>")) depth++;
    } else {
      const text = tok.trim();
      if (!text) continue;
      out.push(`${pad()}${text.replace(/[{}]/g, (c) =>
        `{"${c}"}`)}`);
    }
  }
  if (depth !== 0) throw new Error("markup is not balanced");
  return out.join("\n");
}
