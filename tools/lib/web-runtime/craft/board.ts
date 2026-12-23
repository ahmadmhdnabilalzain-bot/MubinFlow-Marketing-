// Tables that live: flip-board (rows that turn over like a station
// board) and sort-table (a column press re-orders the rows).
import { all, craft, el, fly, seen, SPRING } from "./kit";

const BOARD = "[data-mfc=flip-board]{perspective:900px}"
  + "[data-mfc=flip-board] table{inline-size:100%;border-collapse:separate;"
  + "border-spacing:0 6px;background:currentColor;border-radius:20px;"
  + "padding:clamp(8px,2vw,22px);box-sizing:border-box}"
  + "[data-mfc=flip-board] :is(th,td){text-align:start;padding:12px "
  + "clamp(8px,2vw,20px);font-variant-numeric:tabular-nums;font-weight:600;"
  + "font-size:clamp(15px,2.4vw,26px)}"
  + "[data-mfc=flip-board] caption{text-align:start;padding-block-end:10px;"
  + "font-weight:700;font-size:clamp(20px,3vw,32px)}"
  + "[data-mfc=flip-board] :is(th,td)>span{color:var(--face)}"
  + "[data-mfc=flip-board] thead span{opacity:.62;font-size:.62em}"
  + "[data-mfc=flip-board] tbody :is(th,td){background:color-mix(in srgb,"
  + "var(--face) 9%,transparent)}"
  + "[data-mfc=flip-board] i{display:inline-block;font-style:normal;"
  + "white-space:pre;transform-origin:50% 0}";

/** Cuts a cell into the pieces that turn: letters in Latin, whole words
 * in Arabic so that its letters stay joined. */
function pieces(text: string, ar: boolean): string[] {
  return ar ? text.split(/(\s+)/) : [...text];
}

export const flipBoard = craft("flip-board", BOARD, (c) => {
  const cells = all(c.host, "th,td");
  const was = cells.map((td) => td.innerHTML);
  const units: HTMLElement[] = [];
  for (const td of cells) {
    const text = td.textContent!.trim();
    const spans = pieces(text, c.lang === "ar").map((p) =>
      el("i", { "aria-hidden": "true" }, p));
    units.push(...spans);
    td.setAttribute("aria-label", text);
    td.replaceChildren(el("span", {}, ...spans));
  }
  c.done(() => cells.forEach((td, i) => { td.innerHTML = was[i]!;
    td.removeAttribute("aria-label"); }));
  const turn = (): void => {
    if (c.still) return;
    const gap = Math.min(18, 1500 / units.length);
    units.forEach((u, i) => u.animate([
      { transform: "rotateX(-92deg)", opacity: 0 },
      { transform: "rotateX(24deg)", opacity: 1, offset: 0.6 },
      { transform: "none" }],
    { duration: 420, delay: i * gap, fill: "backwards" }));
  };
  seen(c, c.host, turn, 0.3);
  c.on(c.host, "click", turn);
  const again = el("button", { type: "button" }, c.word("label"));
  c.host.append(again);
  c.done(() => again.remove());
});

const SORT = "[data-mfc=sort-table]{overflow-x:auto}"
  + "[data-mfc=sort-table] table{inline-size:100%;border-collapse:collapse}"
  + "[data-mfc=sort-table] :is(th,td){text-align:start;padding:14px 12px;"
  + "border-block-end:.5px solid var(--line);font-variant-numeric:"
  + "tabular-nums}"
  + "[data-mfc=sort-table] tbody th{font-weight:600}"
  + "[data-mfc=sort-table] thead button{border:0;background:none;"
  + "padding:0;border-radius:6px;font-weight:700;display:inline-flex;"
  + "gap:8px;align-items:center}"
  + "[data-mfc=sort-table] thead button::after{content:'';inline-size:6px;"
  + "block-size:6px;border-inline-end:1px solid;border-block-end:1px solid;"
  + `rotate:45deg;opacity:.4;transition:rotate .4s ${SPRING}}`
  + "[data-mfc=sort-table] [aria-sort] button::after{opacity:1}"
  + "[data-mfc=sort-table] [aria-sort=descending] button::after{"
  + "rotate:225deg}"
  + "[data-mfc=sort-table] [data-on]{background:var(--soft)}";

const AR = "٠١٢٣٤٥٦٧٨٩";
const plain = (s: string): string => s.replace(/[٠-٩]/g,
  (d) => String(AR.indexOf(d))).replace(/[,٬]/g, "").replace("٫", ".");
const num = (s: string): number | null => {
  const m = /-?\d+(\.\d+)?/.exec(plain(s));
  return m ? Number(m[0]) : null;
};

export const sortTable = craft("sort-table", SORT, (c) => {
  const body = c.host.querySelector("tbody")!;
  const heads = all(c.host, "thead th");
  const first = [...body.rows];
  const by = new Intl.Collator(c.lang);
  const sort = (col: number): void => {
    const th = heads[col]!;
    const down = th.getAttribute("aria-sort") === "ascending";
    const at = new Map(first.map((r) => [r, r.getBoundingClientRect()]));
    const rows = [...body.rows].sort((a, b) => {
      const x = a.cells[col]!.textContent!, y = b.cells[col]!.textContent!;
      const n = num(x), m = num(y);
      const d = n !== null && m !== null ? n - m : by.compare(x, y);
      return down ? -d : d;
    });
    heads.forEach((h) => h.removeAttribute("aria-sort"));
    th.setAttribute("aria-sort", down ? "descending" : "ascending");
    body.append(...rows);
    for (const r of rows) {
      [...r.cells].forEach((td, i) => td.toggleAttribute("data-on",
        i === col));
      fly(c, r, at.get(r)!);
    }
  };
  heads.forEach((th, i) => {
    const was = [...th.childNodes];
    const b = el("button", { type: "button" }, ...was);
    th.append(b);
    c.on(b, "click", () => sort(i));
    c.done(() => { th.replaceChildren(...was);
      th.removeAttribute("aria-sort"); });
  });
  c.done(() => body.append(...first));
});
