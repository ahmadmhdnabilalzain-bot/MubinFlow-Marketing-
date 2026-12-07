// Text out of Word and PowerPoint XML: paragraphs as lines, a table
// row as one line with its cells joined by " | ". Reading order is the
// order in the file, which is logical order for Arabic as well.
import { decodeXml, tokens } from "./xml";

type Names = { p: string; t: string; tr: string; tc: string;
  br: string; tab: string };

export const WORD: Names = { p: "w:p", t: "w:t", tr: "w:tr", tc: "w:tc",
  br: "w:br", tab: "w:tab" };
export const SLIDE: Names = { p: "a:p", t: "a:t", tr: "a:tr", tc: "a:tc",
  br: "a:br", tab: "a:tab" };

/** The lines of one XML part. */
export function xmlLines(xml: string, n: Names): string[] {
  const lines: string[] = [];
  let par = ""; let inT = false;
  let row: string[] | null = null; let cell: string[] = [];
  const endPar = () => {
    const s = par.replace(/[ \t]+/g, " ").trim();
    par = "";
    if (s === "") return;
    if (row) cell.push(s); else lines.push(s);
  };
  for (const k of tokens(xml)) {
    if (k.t === "text") { if (inT) par += decodeXml(k.text); continue; }
    if (k.name === n.t) inT = k.t === "open";
    else if (k.name === n.tab && k.t !== "close") par += " ";
    else if (k.name === n.br && k.t !== "close") par += "\n";
    else if (k.name === n.p && k.t === "close") endPar();
    else if (k.name === n.tr && k.t === "open") row = [];
    else if (k.name === n.tc && k.t === "open") cell = [];
    else if (k.name === n.tc && k.t === "close" && row) {
      row.push(cell.join(" ")); cell = [];
    } else if (k.name === n.tr && k.t === "close" && row) {
      lines.push(row.join(" | ")); row = null;
    }
  }
  endPar();
  return lines.flatMap((l) => l.split("\n")).map((l) => l.trim())
    .filter((l) => l !== "");
}
