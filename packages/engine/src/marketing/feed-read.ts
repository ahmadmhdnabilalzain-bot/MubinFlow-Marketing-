// Reads a product feed (CSV, TSV, RSS or Atom XML) into rows of
// named fields. Formats and quoting follow Meta's catalogue
// reference (developers.facebook.com/docs/marketing-api/catalog/
// reference, read 2026-12-10): CSV and TSV with a header row and
// double-quote escaping, RSS 2.0 `item` and Atom `entry` elements,
// top-level elements with or without the `g:` prefix. Nothing here
// reads a clock, a key or the network.
import { z } from "zod";
import { amRead, amRefuse } from "./admath-input";
import type { MarketingAdMathRefusal } from "./admath-input";

/** One product row: its 1-based position among products. */
export type MarketingFeedRow = { row: number;
  fields: Record<string, string> };

/** A feed read into rows. */
export type MarketingFeedRead = { ok: true;
  format: "csv" | "tsv" | "xml"; columns: string[];
  rows: MarketingFeedRow[] };

const Input = z.strictObject({
  // bound: guard: one feed read in memory
  text: z.string().min(1).max(5_000_000),
  format: z.enum(["csv", "tsv", "xml"]).optional(),
});

/** Splits delimited text into records, honouring double quotes and
 * a doubled quote as an escaped one. */
export function marketingFeedSplit(text: string, sep: string):
  string[][] {
  const out: string[][] = [];
  let rec: string[] = [];
  let cell = "";
  let quoted = false;
  const end = (): void => { rec.push(cell); cell = ""; };
  for (let i = 0; i < text.length; i++) {
    const c = text.charAt(i);
    if (quoted) {
      if (c !== "\"") { cell += c; continue; }
      if (text.charAt(i + 1) === "\"") { cell += c; i++; } else {
        quoted = false;
      }
    } else if (c === "\"" && cell === "") quoted = true;
    else if (c === sep) end();
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text.charAt(i + 1) === "\n") i++;
      end(); out.push(rec); rec = [];
    } else cell += c;
  }
  if (cell !== "" || rec.length > 0) { end(); out.push(rec); }
  return out.filter((r) => r.some((x) => x.trim() !== ""));
}

const norm = (h: string): string =>
  h.replace(/^\uFEFF/, "").trim().replace(/^g:/i, "").toLowerCase();

function table(text: string, sep: string): MarketingFeedRead {
  const recs = marketingFeedSplit(text, sep);
  const columns = (recs[0] ?? []).map(norm);
  const rows = recs.slice(1).map((r, n) => {
    const fields: Record<string, string> = {};
    columns.forEach((c, k) => { fields[c] = (r[k] ?? "").trim(); });
    return { row: n + 1, fields };
  });
  return { ok: true, format: sep === "\t" ? "tsv" : "csv", columns,
    rows };
}

const ENT: Record<string, string> = { amp: "&", lt: "<", gt: ">",
  quot: "\"", apos: "'" };
function unescapeXml(s: string): string {
  return s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e: string) => {
      if (e.startsWith("#")) {
        const n = e[1] === "x" || e[1] === "X"
          ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
        return Number.isFinite(n) && n > 0 && n < 0x110000
          ? String.fromCodePoint(n) : m;
      }
      return ENT[e.toLowerCase()] ?? m;
    });
}

function leaves(block: string): Record<string, string> {
  const fields: Record<string, string> = {};
  const re = /<([A-Za-z_][\w:.-]*)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/g;
  for (let m = re.exec(block); m; m = re.exec(block)) {
    const name = norm(m[1] ?? "");
    const inner = m[2] ?? "";
    if (name in fields) continue;
    fields[name] = unescapeXml(inner).trim();
  }
  return fields;
}

function xml(text: string): MarketingFeedRead {
  const items = [...text.matchAll(
    /<(item|entry)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/g)];
  const rows = items.map((m, n) => ({ row: n + 1,
    fields: leaves(m[2] ?? "") }));
  const columns = [...new Set(rows.flatMap((r) =>
    Object.keys(r.fields)))];
  return { ok: true, format: "xml", columns, rows };
}

/** The format a text most likely is: XML by its first character,
 * TSV when the header line holds a tab and no comma. */
export function marketingFeedSniff(text: string): "csv" | "tsv" | "xml" {
  const t = text.replace(/^\uFEFF/, "").trimStart();
  if (t.startsWith("<")) return "xml";
  const head = t.split(/\r?\n/, 1)[0] ?? "";
  return head.includes("\t") && !head.includes(",") ? "tsv" : "csv";
}

/** Reads a feed. Refuses an empty feed, one with no product rows or
 * no header, and an XML feed with no `item` or `entry` elements. */
export function marketingReadFeed(input: unknown):
  MarketingFeedRead | MarketingAdMathRefusal {
  const r = amRead(Input, input);
  if (!r.ok) return r;
  const format = r.data.format ?? marketingFeedSniff(r.data.text);
  const read = format === "xml" ? xml(r.data.text)
    : table(r.data.text, format === "tsv" ? "\t" : ",");
  if (read.rows.length === 0) {
    return amRefuse("invalid-request", format === "xml"
      ? "the XML holds no item or entry elements: nothing to check"
      : "the feed holds a header and no product rows");
  }
  return read;
}
