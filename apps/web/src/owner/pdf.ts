// A dataset as a PDF report, A4 landscape, English or Arabic (set
// right to left, columns mirrored). Built by code, no tool between.
import { deflateSync } from "node:zlib";
import { say, show, type Dataset, type Lang, type Table } from "./model";
import { Charset, drawText, fit, rect, toUnicode, widthOf, type Ink,
  type Weight }
  from "./pdf-text";

const W = 842, H = 595, M = 36, ROW = 17, SIZE = 8;
const INK: Ink = [0.09, 0.094, 0.11], GREY: Ink = [0.4, 0.41, 0.44];
const ACCENT: Ink = [0.043, 0.431, 0.388], WASH: Ink = [0.89, 0.945, 0.933];
const ZEBRA: Ink = [0.965, 0.957, 0.933], LINE: Ink = [0.906, 0.894, 0.863];
const WHITE: Ink = [1, 1, 1];
const T = { en: { brand: "MubinFlow · Owner report", page: "Page",
  of: "of", asOf: "As of", none: "Nothing in this range." },
ar: { brand: "مبين فلو · تقرير المالك", page: "صفحة", of: "من",
  asOf: "حتى", none: "لا شيء في هذا النطاق." } } as const;

type Page = { ops: string[]; y: number };

class Doc {
  pages: Page[] = [];
  cur: Page | null = null;
  readonly cs = new Charset();
  constructor(readonly lang: Lang, readonly d: Dataset) { this.add(); }
  get rtl() { return this.lang === "ar"; }
  get page(): Page { return this.pages.at(-1)!; }
  add(): Page {
    const p: Page = { ops: [], y: M + 28 };
    this.pages.push(p);
    return p;
  }
  /** Text at the reading start (or end) of a box. */
  text(s: string, size: number, x0: number, x1: number, y: number,
    ink: Ink, end = false, w: Weight = "regular") {
    const t = fit(s, size, x1 - x0, w);
    const right = this.rtl ? !end : end;
    (this.cur ?? this.page).ops.push(drawText(t, size, right ? x1 : x0,
      y, ink, this.rtl, right ? "right" : "left", this.cs, w));
  }
  room(h: number) { if (this.page.y + h > H - M - 18) this.add(); }
}

function kpis(g: Doc) {
  if (g.d.kpis.length === 0) return;
  const n = Math.min(5, g.d.kpis.length);
  const w = (W - 2 * M - (n - 1) * 8) / n;
  for (let i = 0; i < g.d.kpis.length; i += n) {
    g.room(46);
    const y = g.page.y;
    g.d.kpis.slice(i, i + n).forEach((k, j) => {
      const x = g.rtl ? W - M - (j + 1) * w - j * 8 : M + j * (w + 8);
      g.page.ops.push(rect(x, y, w, 40, LINE), rect(x + 0.6, y + 0.6,
        w - 1.2, 38.8, WHITE));
      const tone = k.tone === "bad" ? [0.64, 0.15, 0.16] as Ink
        : k.tone === "warn" ? [0.64, 0.34, 0.1] as Ink : INK;
      g.text(say(k.label, g.lang), 7, x + 8, x + w - 8, y + 14, GREY);
      g.text(show(g.lang, k.kind, k.value), 14, x + 8, x + w - 8,
        y + 32, tone, false, "bold");
    });
    g.page.y += 48;
  }
}

function widths(t: Table, g: Doc): number[] {
  const avail = W - 2 * M;
  const want = t.columns.map((c, i) => Math.min(190, Math.max(46,
    widthOf(say(c.label, g.lang), SIZE, "bold") + 12,
    ...t.rows.slice(0, 40).map((r) => widthOf(show(g.lang, c.kind,
      r[i] ?? null), SIZE, "regular") + 12))));
  const sum = want.reduce((a, b) => a + b, 0);
  return want.map((w) => w * Math.min(1.4, avail / sum));
}

function table(g: Doc, t: Table) {
  const w = widths(t, g);
  const used = w.reduce((a, b) => a + b, 0);
  const left = g.rtl ? W - M - used : M;
  const edge = (i: number) => {
    const before = w.slice(0, i).reduce((a, b) => a + b, 0);
    return g.rtl ? [W - M - before - w[i]!, W - M - before]
      : [M + before, M + before + w[i]!];
  };
  const head = () => {
    g.room(ROW * 3);
    g.page.ops.push(rect(left, g.page.y, used, ROW, WASH));
    t.columns.forEach((c, i) => {
      const [a, b] = edge(i);
      g.text(say(c.label, g.lang), SIZE, a! + 5, b! - 5,
        g.page.y + 11.5, ACCENT, false, "bold");
    });
    g.page.y += ROW;
  };
  g.room(ROW * 4);
  g.text(say(t.title, g.lang), 11, M, W - M, g.page.y + 12, INK, false,
    "bold");
  g.page.y += 20;
  if (t.rows.length === 0) {
    g.text(T[g.lang].none, SIZE, M, W - M, g.page.y + 11, GREY);
    g.page.y += ROW + 8;
    return;
  }
  head();
  t.rows.forEach((r, n) => {
    if (g.page.y + ROW > H - M - 18) { g.add(); head(); }
    if (n % 2 === 1) g.page.ops.push(rect(left, g.page.y, used, ROW, ZEBRA));
    t.columns.forEach((c, i) => {
      const [a, b] = edge(i);
      const num = c.kind !== "text" && c.kind !== "date";
      g.text(show(g.lang, c.kind, r[i] ?? null), SIZE, a! + 5, b! - 5,
        g.page.y + 11.5, INK, num);
    });
    g.page.y += ROW;
  });
  g.page.y += 14;
}

const f = (n: number) => String(Math.round(n * 100) / 100);
const hex = (s: string) => {
  const b = Buffer.from(`\uFEFF${s}`, "utf16le");
  b.swap16();
  return `<${b.toString("hex")}>`;
};

export function toPdf(d: Dataset, lang: Lang): Buffer {
  const g = new Doc(lang, d);
  const words = T[lang];
  g.text(say(d.title, lang), 20, M, W - M, M + 22, INK, false, "bold");
  g.text(say(d.lead, lang), 9, M, W - M, M + 38, GREY);
  g.text(`${words.asOf} ${show(lang, "date", d.asOf)}`, 8, M, W - M,
    M + 52, GREY);
  g.page.y = M + 64;
  kpis(g);
  for (const t of d.tables) table(g, t);
  const n = g.pages.length;
  g.pages.forEach((p, i) => {
    p.ops.unshift(`1 0 0 -1 0 ${H} cm\n`, rect(0, 0, W, 6, ACCENT));
    const foot = `${words.page} ${show(lang, "int", i + 1)} `
      + `${words.of} ${show(lang, "int", n)}`;
    g.cur = p;
    g.text(words.brand, 7, M, W - M, H - M + 4, GREY);
    g.text(foot, 7, M, W - M, H - M + 4, GREY, true);
  });
  g.cur = null;
  return file(g, d, lang);
}

function file(g: Doc, d: Dataset, lang: Lang): Buffer {
  const parts: Buffer[] = [Buffer.from("%PDF-1.5\n%\xE2\xE3\xCF\xD3\n",
    "latin1")];
  const at: number[] = [];
  let len = parts[0]!.length;
  const put = (id: number, body: Buffer | string) => {
    const b = Buffer.concat([Buffer.from(`${id} 0 obj\n`, "latin1"),
      Buffer.from(body), Buffer.from("\nendobj\n", "latin1")]);
    at[id] = len; len += b.length; parts.push(b);
  };
  const n = g.pages.length;
  put(1, `<< /Type /Catalog /Pages 2 0 R /Lang (${lang}) `
    + `/ViewerPreferences << /Direction /${lang === "ar" ? "R2L" : "L2R"} `
    + ">> >>");
  put(2, `<< /Type /Pages /Kids [${g.pages.map((_, i) => `${4 + i * 2} 0 R`)
    .join(" ")}] /Count ${n} >>`);
  put(3, `<< /Title ${hex(say(d.title, lang))} /Producer (MubinFlow owner `
    + `dashboard) /Creator (MubinFlow) >>`);
  g.pages.forEach((p, i) => {
    const z = deflateSync(Buffer.from(p.ops.join(""), "latin1"));
    put(4 + i * 2, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${f(W)} `
      + `${f(H)}] /Contents ${5 + i * 2} 0 R /Resources << /Font << `
      + `/F1 ${4 + n * 2} 0 R >> >> >>`);
    put(5 + i * 2, Buffer.concat([Buffer.from(`<< /Length ${z.length} `
      + "/Filter /FlateDecode >>\nstream\n", "latin1"), z,
    Buffer.from("\nendstream", "latin1")]));
  });
  const fontId = 4 + n * 2, mapId = fontId + 1, procId = fontId + 2;
  const codes = Math.max(1, g.cs.size);
  put(fontId, `<< /Type /Font /Subtype /Type3 /FontBBox [0 0 0 0] `
    + `/FontMatrix [0.001 0 0 0.001 0 0] /CharProcs << /g ${procId} 0 R >> `
    + `/Encoding << /Type /Encoding /Differences [1 ${"/g ".repeat(codes)}] `
    + `>> /FirstChar 1 /LastChar ${codes} /Widths [${"500 ".repeat(codes)}] `
    + `/ToUnicode ${mapId} 0 R >>`);
  const map = toUnicode(g.cs);
  put(mapId, `<< /Length ${map.length} >>\nstream\n${map}\nendstream`);
  put(procId, "<< /Length 8 >>\nstream\n500 0 d0\nendstream");
  const size = procId + 1;
  let xref = `xref\n0 ${size}\n0000000000 65535 f \n`;
  for (let i = 1; i < size; i++) {
    xref += `${String(at[i]).padStart(10, "0")} 00000 n \n`;
  }
  parts.push(Buffer.from(`${xref}trailer\n<< /Size ${size} /Root 1 0 R `
    + `/Info 3 0 R >>\nstartxref\n${len}\n%%EOF\n`, "latin1"));
  return Buffer.concat(parts);
}
