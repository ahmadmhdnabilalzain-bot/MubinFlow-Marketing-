// Guide pages eight to thirteen: type, imagery, device, applications,
// misuse and the closing checklist.
import { deviceSvg, DEVICES } from "./device";
import { fontRecord } from "./fonts";
import { type Ctx, at, esc, groundOf, lk, lockupOf, page } from "./guide-parts";
import { misuseCells } from "./guide-misuse";
import { NO_TYPE } from "./data";
import { hexOf } from "./svg";
import { isDrawn } from "./types";

const S = "inset-inline-start";
const primaryHex = (c: Ctx) => (c.id.palette.find((p) => p.role ===
  "primary") ?? c.id.palette[0]!).hex.toUpperCase();

export function type(c: Ctx): string {
  const { id } = c, t = id.type;
  const head = (k: "latin" | "arabic") => t?.[k] ? fontRecord(t[k]!.heading) :
    undefined;
  const lat = head("latin"), ar = head("arabic");
  const aw = id.wordmark.arabic;
  const arName = aw ? (isDrawn(aw) ? aw.label : aw.text) : "";
  const none = NO_TYPE[0]!.toUpperCase() + NO_TYPE.slice(1);
  const body = !t ? `<p class="body" ${at(5, 22, 60)}>${esc(none)}.</p>` :
    `<div ${at(5, 17, undefined, undefined, "color:var(--primary);" +
      "font:700 21cqw/1 var(--h)")}>Aa</div>` +
    `<div ${at(5, 41, 40)}><h3>${lat!.family} ${lat!.style}</h3>` +
    `<p style="opacity:.7">Headings and body. ${esc(lat!.licence.name)}` +
    `</p><p style="font-size:2cqw;margin-top:1.4cqw;line-height:1.35">` +
    `ABCDEFGHIJKLM<br>NOPQRSTUVWXYZ<br>abcdefghijklm<br>nopqrstuvwxyz<br>` +
    `0123456789 &amp; ! ? @ %</p></div>` +
    `<div ${at(52, 18, 43)}><p class="kick">Hierarchy</p>` +
    `<p style="font:700 4.4cqw/1.05 var(--h);margin:1.4cqw 0 1.6cqw">` +
    `Heading one</p><p style="font:700 2.4cqw/1.2 var(--h);margin-bottom:` +
    `1.4cqw">Heading two, a line to lead in</p><p class="body" ` +
    `style="max-width:none">Body text sets at a comfortable measure and ` +
    `leaves room around it. Contrast stays above the AA line.</p>` +
    `<p style="font-size:.95cqw;letter-spacing:.14em;text-transform:` +
    `uppercase;opacity:.65;margin-top:1.4cqw">Caption and label</p>` +
    (ar && t?.arabic ? `<div class="ar" style="margin-top:3cqw"><p ` +
      `style="font:700 4cqw/1.2 var(--h-ar)">${esc(arName)}</p>` +
      `<p style="font:700 2cqw/1.7 var(--h-ar);opacity:.8">ا ب ت ث ج ح خ ` +
      `د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن ه و ي</p></div>` : "") + `</div>`;
  return page(c, 8, "Type", "", `<div ${at(5, 8.5)}><p class="kick">07 Type` +
    `</p><h2 style="margin-top:1cqw">${esc(lat?.family ?? "Type")}</h2>` +
    `</div>${body}`);
}

export function imagery(c: Ctx): string {
  const rules = c.id.story?.imagery ?? ["Keep the subject sharp and the " +
    "ground simple", "Leave room for the lockup inside its clear space",
  "Let the palette show up as accents, never as a filter"];
  const n = 3, w = 29.07;
  const frames = Array.from({ length: n }, (_x, i) => {
    const src = c.images[i];
    const inner = src ? `<img src="${src}" alt="" style="width:100%;` +
      `height:100%;object-fit:cover;display:block">` :
      deviceSvg(c.id, DEVICES[i % 3]!, 29.07, 31, groundOf(c, "colour"),
        0.22).replace("<svg ", `<svg style="width:100%;height:100%" `);
    return `<div ${at(5 + i * (w + 1.4), 18, w, 31, "border-radius:.7cqw;" +
      "overflow:hidden")}>${inner}</div>`;
  }).join("");
  const li = rules.map((r) => `<li>${esc(r)}</li>`).join("");
  return page(c, 9, "Imagery", "", `<div ${at(5, 8.5)}><p class="kick">` +
    `08 Imagery</p><h2 style="margin-top:1cqw">How pictures look</h2></div>` +
    `${frames}<ul class="body" ${at(5, 53, 90)} style="max-width:none;` +
    `margin:0;` +
    `padding-inline-start:1.6cqw;columns:3;column-gap:3cqw;` +
    `list-style:square">` +
    `${li}</ul>`);
}

const DEV_NAME = { tile: "Repeat", crop: "Crop", orbit: "Orbit" } as const;
const DEV_USE = { tile: "Wrapping, tissue, backgrounds",
  crop: "Covers and large-format; the mark bleeds off the edge",
  orbit: "Banners and decks: the mark turns round a point" } as const;

export function device(c: Ctx): string {
  const g = groundOf(c, "colour"), w = 29.07, h = 30;
  const tiles = DEVICES.map((k, i) => `<div ${at(5 + i * (w + 1.4), 20, w, h,
    "border-radius:.7cqw;overflow:hidden")}>${deviceSvg(c.id, k, w, h, g,
    0.2).replace("<svg ", `<svg style="width:100%;height:100%" `)}</div>` +
    `<div ${at(5 + i * (w + 1.4), 20 + h + 1.2, w)}><h3>${DEV_NAME[k]}</h3>` +
    `<p class="body" style="font-size:1cqw">${DEV_USE[k]}</p></div>`)
    .join("");
  return page(c, 10, "Brand device", "", `<div ${at(5, 8.5)}><p ` +
    `class="kick">09 The device</p><h2 style="margin-top:1cqw">The mark ` +
    `as a pattern</h2></div>${tiles}`);
}

/** An absolutely placed box, in cqw, with extra style and content. */
const box = (x: number, y: number, w: number, h: number, style: string,
  inner: string): string =>
  `<div style="${S}:${x}cqw;top:${y}cqw;width:${w}cqw;` +
  `height:${h}cqw;` +
  `${style}">${inner}</div>`;
const fill = "position:absolute;inset:0;width:100%;height:100%";
const lift = "box-shadow:0 .6cqw 1.6cqw #0003";

export function applications(c: Ctx): string {
  const { id } = c, prim = primaryHex(c), paper = hexOf(id, id.paper);
  const main = lockupOf(c, "horizontal"), mark = lockupOf(c, "mark");
  const dev = (k: "crop" | "orbit", w: number, h: number) =>
    deviceSvg(id, k, w, h, prim, 0.2).replace("<svg ", `<svg style="${fill}" `);
  const corner = (x: string, inner: string) =>
    `<div style="position:absolute;${x}">${inner}</div>`;
  const card = box(5, 18, 28, 16, `background:${prim};border-radius:.5cqw;` +
    `overflow:hidden;${lift}`, dev("crop", 28, 16) +
    corner(`${S}:2cqw;bottom:2cqw`, lk(c, main, "reversed", 2.6)));
  const back = box(35, 18, 28, 16, `background:${paper};border-radius:.5cqw;` +
    `border:.1cqw solid #0002;${lift}`,
  corner("inset-inline-start:2cqw;top:2cqw", lk(c, mark, "colour", 3)) +
    corner(`${S}:2cqw;bottom:2cqw;font-size:.85cqw;line-height:1.6`,
      "<b>Name Surname</b><br>Title<br>+971 4 000 0000"));
  const centred = "display:grid;place-items:center";
  const av = box(66, 18, 12, 12, `background:${prim};border-radius:50%;` +
    centred, lk(c, mark, "reversed", 6.4));
  const icon = box(81, 18, 12, 12, `background:${prim};border-radius:22%;` +
    `${centred};${lift}`, lk(c, mark, "reversed", 7));
  const banner = box(5, 38, 58, 17, `background:${prim};overflow:hidden;` +
    "border-radius:.5cqw", dev("orbit", 58, 17) + corner(`${S}:3cqw;top:50%;` +
    "transform:translateY(-50%)", lk(c, main, "reversed", 4)));
  const sheet = box(66, 34, 27, 21, `background:#fff;${lift};` +
    "border-radius:.3cqw", corner(`${S}:1.8cqw;top:1.8cqw`,
    lk(c, main, "colour", 2.2)) + corner(`${S}:1.8cqw;` +
    `inset-inline-end:1.8cqw;top:7cqw;height:.1cqw;background:${prim}`, ""));
  const cap = (x: number, y: number, t: string) => `<p class="body" ` +
    `style="${S}:${x}cqw;top:${y}cqw;font-size:.9cqw;opacity:.6">` +
    `${t}</p>`;
  return page(c, 11, "In use", "", `<div ${at(5, 8.5)}><p class="kick">10 In ` +
    `use</p><h2 style="margin-top:1cqw">The system at work</h2></div>` +
    `${card}${back}${av}${icon}${banner}${sheet}` +
    cap(5, 35, "Business card, front and back") + cap(66, 31, "Avatar and app" +
      " icon") + cap(5, 56, "Cover banner") + cap(66, 56, "Letterhead"));
}

export function misuse(c: Ctx): string {
  const lkp = lockupOf(c, "horizontal");
  const cells = misuseCells(c.id, lkp).map((m) => `<figure class="no">` +
    `${m.svg}<figcaption>Do not ${esc(m.label)}</figcaption></figure>`)
    .join("");
  return page(c, 12, "Misuse", "", `<div ${at(5, 8.5)}><p class="kick">11 ` +
    `Misuse</p><h2 style="margin-top:1cqw">What not to do</h2></div>` +
    `<div ${at(5, 21, 90, undefined, "display:grid;grid-template-" +
      "columns:repeat(4,1fr);gap:1.2cqw")}>${cells}</div>`);
}

export function closing(c: Ctx): string {
  const main = lockupOf(c, "horizontal");
  const items = ["The right lockup for the space", "Clear space kept on " +
    "every side", "Colours from the palette only", "Text passes the " +
    "contrast pairs", "Nothing stretched, rotated or shadowed"];
  return `<section class="page ink" id="p13" aria-label="Checklist">` +
    deviceSvg(c.id, "orbit", 100, 70.7, hexOf(c.id, c.id.ink), 0.16)
      .replace("<svg ", `<svg class="dev" `) +
    `<div ${at(5, 9)}><p class="kick">Before it goes out</p>` +
    `<h2 style="margin-top:1cqw">Five checks</h2></div>` +
    `<ol class="lead" ${at(5, 22, 50)} style="padding-inline-start:2cqw;` +
    `margin:0">${items.map((i) => `<li style="margin-bottom:1cqw">` +
      `${i}</li>`).join("")}</ol><div ${at(5, 58)}>${lk(c, main, "reversed",
      3.4)}</div><p class="body" ${at(55, 58, 40)} style="font-size:.95cqw">` +
    `Trade mark registrability is for the client to check with a ` +
    `professional.</p><div class="foot"><span>Brand guidelines</span>` +
    `<span dir="ltr">` +
    `${String(c.total).padStart(2, "0")} / ` +
    `${String(c.total).padStart(2, "0")}` +
    `</span></div></section>`;
}
