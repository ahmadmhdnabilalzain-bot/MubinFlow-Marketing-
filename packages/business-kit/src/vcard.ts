// vCard 4.0 (RFC 6350, read 2026-12-11 at rfc-editor.org). Plain text,
// CRLF lines folded at 75 octets without splitting a UTF-8 character.
// The Arabic name is a second FN under the same ALTID, and also a
// NICKNAME, because some phones drop the second FN.
import type { View } from "./gate";
import { KitRefused } from "./types";

const esc = (s: string): string => s.replace(/\\/g, "\\\\")
  .replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
const quote = (s: string): string => `"${s.replace(/"/g, "'")}"`;

export const telUri = (p: string): string => {
  const d = p.replace(/[\s().-]/g, "");
  if (!/^\+\d{7,15}$/.test(d)) {
    throw new KitRefused([`phone "${p}" is not international (+971 ...)`]);
  }
  return `tel:${d}`;
};

/** Fold one logical line at 75 octets. */
export function fold(line: string): string {
  const out: string[] = [];
  let cur = "", n = 0;
  for (const ch of line) {
    const b = Buffer.byteLength(ch);
    const limit = out.length === 0 ? 75 : 74;
    if (n + b > limit) { out.push(cur); cur = ""; n = 0; }
    cur += ch; n += b;
  }
  out.push(cur);
  return out.join("\r\n ");
}

type Who = { name: string; title?: string };

function pair(prop: string, id: number, lang: string, one: string,
  ar?: string): string[] {
  const p = (l: string) => `${prop};ALTID=${id};LANGUAGE=${l}`;
  return [`${p(lang)}:${esc(one)}`,
    ...(ar ? [`${p("ar")}:${esc(ar)}`] : [])];
}

/** One contact card. `en` is the main view (Arabic in an Arabic-only
 * kit); `ar` adds the Arabic forms beside English. */
export function vcard(en: View, ar: View | undefined, i: number): string {
  const p = en.people[i];
  if (!p) throw new KitRefused([`no confirmed person at ${i}`]);
  const pa: Who | undefined = ar?.people[i];
  const L = en.lang;
  const lines = ["BEGIN:VCARD", "VERSION:4.0", ...pair("FN", 1, L, p.name,
    pa?.name), ...(pa ? [`NICKNAME;LANGUAGE=ar:${esc(pa.name)}`] : []),
  ...pair("ORG", 2, L, en.name, ar?.name),
  ...pair("TITLE", 3, L, p.title, pa?.title)];
  const tels = [p.phone, ...en.phones].filter((x): x is string => !!x);
  [...new Set(tels)].forEach((t, k) => lines.push(
    `TEL;VALUE=uri;TYPE=work,voice${k === 0 ? ";PREF=1" : ""}:${telUri(t)}`));
  lines.push(`EMAIL;TYPE=work:${esc(p.email ?? en.email)}`);
  if (en.web) lines.push(`URL;TYPE=work:${en.web}`);
  if (en.address) lines.push(`ADR;TYPE=work;LABEL=${quote(en.address)}:` +
    `;;${esc(en.address)};;;;`);
  lines.push(`LANG;PREF=1:${L}`, ...(ar ? ["LANG;PREF=2:ar"] : []));
  lines.push("END:VCARD");
  return lines.map(fold).join("\r\n") + "\r\n";
}

export type Prop = { name: string; params: Record<string, string>;
  value: string };

/** Read a vCard back: unfold, split, unescape. For tests and checks. */
export function parseVcard(text: string): Prop[] {
  return text.replace(/\r\n[ \t]/g, "").split(/\r\n/).filter(Boolean)
    .map((ln) => {
      const m = /^([^:;]+)((?:;(?:[^:";]|"[^"]*")+)*):(.*)$/.exec(ln)!;
      const params: Record<string, string> = {};
      for (const a of m[2]!.split(";").filter(Boolean)) {
        const [k, v = ""] = a.split("=");
        params[k!.toUpperCase()] = v.replace(/^"|"$/g, "");
      }
      return { name: m[1]!.toUpperCase(), params, value: m[3]!
        .replace(/\\n/g, "\n").replace(/\\([;,\\])/g, "$1") };
    });
}
