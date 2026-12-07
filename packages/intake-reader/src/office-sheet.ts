// A spreadsheet's sheets as text: one line for each row, cells joined
// by " | ", empty cells kept as gaps so columns stay in place.
import type { PagePlan } from "./types";
import { zipText, type ZipEntry } from "./zip";
import { attr, decodeXml, tokens } from "./xml";

function strings(xml: string | null): string[] {
  const out: string[] = [];
  if (xml === null) return out;
  let cur: string | null = null; let inT = false;
  for (const k of tokens(xml)) {
    if (k.t === "text") { if (inT && cur !== null) cur += decodeXml(k.text); }
    else if (k.name === "si") { if (k.t === "open") cur = ""; else {
      out.push(cur ?? ""); cur = null; } }
    else if (k.name === "t") inT = k.t === "open";
  }
  return out;
}

const colOf = (ref: string): number => {
  let n = 0;
  for (const c of /^[A-Z]+/.exec(ref)?.[0] ?? "") {
    n = n * 26 + c.charCodeAt(0) - 64;
  }
  return n - 1;
};

function sheetRows(xml: string, shared: string[], max: number) {
  const rows: string[] = []; let cells: string[] = [];
  let type = ""; let col = 0; let inV = false; let val = ""; let left = 0;
  const end = () => {
    if (cells.some((c) => c !== "")) {
      if (rows.length < max) rows.push(cells.join(" | ")); else left++;
    }
    cells = [];
  };
  for (const k of tokens(xml)) {
    if (k.t === "text") { if (inV) val += decodeXml(k.text); continue; }
    if (k.name === "c" && k.t !== "close") {
      type = attr(k.attrs, "t") ?? ""; val = "";
      col = colOf(attr(k.attrs, "r") ?? "A1");
      while (cells.length < col) cells.push("");
    } else if (k.name === "v" || k.name === "t") inV = k.t === "open";
    else if (k.name === "c" && k.t === "close") {
      cells.push((type === "s" ? shared[Number(val)] ?? "" : val).trim());
    } else if (k.name === "row" && k.t === "close") end();
  }
  return { rows, left };
}

/** The pages of a workbook, in the order of its sheets. */
export function sheetPages(z: Map<string, ZipEntry>, maxRows: number):
{ pages: PagePlan[]; leftOut: string[] } {
  const shared = strings(zipText(z, "xl/sharedStrings.xml"));
  const wb = zipText(z, "xl/workbook.xml") ?? "";
  const names: string[] = [];
  for (const k of tokens(wb)) {
    if (k.t !== "text" && k.name === "sheet") {
      names.push(attr(k.attrs, "name") ?? "");
    }
  }
  const files = [...z.keys()].filter((k) =>
    /^xl\/worksheets\/sheet\d+\.xml$/.test(k)).sort((a, b) =>
    Number(/(\d+)\.xml$/.exec(a)?.[1]) - Number(/(\d+)\.xml$/.exec(b)?.[1]));
  const pages: PagePlan[] = []; const leftOut: string[] = [];
  files.forEach((f, i) => {
    const r = sheetRows(zipText(z, f) ?? "", shared, maxRows);
    const head = names[i] ? `Sheet: ${names[i]}\n` : "";
    pages.push({ n: i + 1, text: head + r.rows.join("\n") });
    if (r.left > 0) leftOut.push(`${r.left} rows of sheet ${i + 1} were `
      + "not read: row limit");
  });
  return { pages, leftOut };
}
