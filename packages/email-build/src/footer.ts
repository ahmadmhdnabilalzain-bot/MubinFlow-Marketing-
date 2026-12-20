// The footer: brand, a line of address or reason, links, and the
// unsubscribe link. On the paper colour, 13 px, readable in dark mode.
import type { Block } from "./spec";
import { cell, type Ctx, esc, table, type } from "./parts";
import { marketingArabicIn } from "@payroll/contract/arabic-in";
import arGroup from
  "../../../org/client-arabic/groups/email-build-footer.json";
const arIn = marketingArabicIn("email-build-footer", arGroup);

type Foot = Extract<Block, { type: "footer" }>;

export function footer(c: Ctx, b: Foot): string {
  const t = c.t;
  const link = (text: string, url: string): string =>
    `<a class="dm-head" href="${esc(url)}" style="font-family:${c.body};` +
    `${type(c, 13, 1.5)}color:${t.primary};text-decoration:underline">` +
    `${esc(text)}</a>`;
  const brand = b.brand ? `<div class="dm-head" style="margin:0 0 10px;` +
    `font-family:${c.display};font-size:20px;font-weight:bold;` +
    `color:${t.primary}">${esc(b.brand)}</div>` : "";
  const links = (b.links ?? []).map((l) => link(l.text, l.url))
    .join(" &nbsp;&middot;&nbsp; ");
  const row = (s: string, mt: number): string => s
    ? `<div style="margin-top:${mt}px">${s}</div>` : "";
  const unsub = link(c.rtl ? arIn("k001", "Unsubscribe") : "Unsubscribe",
    b.unsubscribe);
  const inner = `${brand}<div class="dm-muted" style="font-family:` +
    `${c.body};${type(c, 13, 1.5)}color:${t.muted}">${esc(b.text)}</div>` +
    `${row(links, 14)}${row(unsub, 14)}`;
  return table(`<tr>${cell(inner, `text-align:${c.start}`)}</tr>`,
    'class="dm-panel2 px"',
    `background-color:${t.paper};padding:32px 36px 36px`);
}
