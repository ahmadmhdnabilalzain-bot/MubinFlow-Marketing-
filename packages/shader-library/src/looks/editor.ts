// The editor page: a list of looks, the picture, the controls grouped as
// Colours / Look / Motion, and a bar with Copy prompt and Export. Runs in
// a browser; build it with live/build-editor.ts into one html file.
import looks from "./looks.json";
import { marketingLookExport, marketingLookPrompt,
  type MarketingLookFormat } from "./export";
import { marketingLookRenderer } from "./render";
import { marketingLookDefaults, marketingLookNormalise,
  marketingLookSchema, type MarketingLookControl,
  type MarketingLookSettings } from "./schema";
import { marketingTechniqueById } from "./techniques";
import type { MarketingLookRow } from "./types";

const ROWS = looks as MarketingLookRow[];
const $ = <T extends HTMLElement>(id: string): T =>
  document.getElementById(id) as T;

let row = ROWS.find((r) => location.hash.slice(1) === r.id) ?? ROWS[0]!;
let values: MarketingLookSettings = {};
let renderer: ReturnType<typeof marketingLookRenderer> | null = null;
let pointer: [number, number] = [.5, .5];
const canvas = $<HTMLCanvasElement>("stage");
const gl = canvas.getContext("webgl2", { preserveDrawingBuffer: true })!;

function select(id: string): void {
  row = ROWS.find((r) => r.id === id) ?? row;
  location.hash = row.id;
  const t = marketingTechniqueById(row.tech);
  const schema = marketingLookSchema(row, t);
  values = marketingLookDefaults(schema);
  renderer?.dispose();
  renderer = marketingLookRenderer(gl, row, t, schema);
  $("title").textContent = row.name;
  $("about").textContent = t.about;
  panel(schema.controls);
}

function field(c: MarketingLookControl): HTMLElement {
  const wrap = document.createElement("label");
  wrap.className = "ctl";
  const name = document.createElement("span");
  name.textContent = c.label;
  const input = document.createElement("input");
  const out = document.createElement("output");
  if (c.kind === "choice") {
    const sel = document.createElement("select");
    for (const o of c.options) sel.add(new Option(o, o));
    sel.value = String(values[c.key]);
    sel.onchange = () => { values[c.key] = sel.value; };
    wrap.append(name, sel); return wrap;
  }
  input.type = c.kind === "colour" ? "color" : "range";
  if (c.kind === "range") {
    input.min = String(c.min); input.max = String(c.max);
    input.step = String(c.step);
  }
  input.value = String(values[c.key]);
  out.textContent = String(values[c.key]);
  input.oninput = () => {
    values[c.key] = c.kind === "colour" ? input.value : Number(input.value);
    out.textContent = String(values[c.key]);
  };
  wrap.append(name, input, out);
  return wrap;
}

function panel(controls: MarketingLookControl[]): void {
  const host = $("controls"); host.replaceChildren();
  for (const g of ["Colours", "Look", "Motion"]) {
    const list = controls.filter((c) => c.group === g);
    if (!list.length) continue;
    const h = document.createElement("h3"); h.textContent = g;
    host.append(h, ...list.map(field));
  }
}

// Reduced motion holds one still frame; off screen nothing is drawn (a
// hidden tab gets no animation frames at all).
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
let seen = true;

function frame(now: number): void {
  if (!seen) { requestAnimationFrame(frame); return; }
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const w = Math.round(canvas.clientWidth * dpr);
  const h = Math.round(canvas.clientHeight * dpr);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w; canvas.height = h; }
  const s = marketingLookNormalise(marketingLookSchema(row,
    marketingTechniqueById(row.tech)), values);
  const t = calm ? marketingTechniqueById(row.tech).stillAt : now / 1000;
  renderer?.draw(t, s, pointer);
  requestAnimationFrame(frame);
}

function exportCode(format: MarketingLookFormat): void {
  const e = marketingLookExport(row, values, format);
  $<HTMLTextAreaElement>("code").value = e.code;
  $("codefile").textContent = `${e.file} (${e.bytes} bytes)`;
  $("dialog").hidden = false;
}

function boot(): void {
  const list = $("list");
  for (const r of ROWS) {
    const b = document.createElement("button");
    b.textContent = r.name; b.onclick = () => select(r.id);
    list.append(b);
  }
  canvas.onpointermove = (e) => { const b = canvas.getBoundingClientRect();
    pointer = [(e.clientX - b.left) / b.width,
      1 - (e.clientY - b.top) / b.height]; };
  $("copyprompt").onclick = () => navigator.clipboard.writeText(
    marketingLookPrompt(row, values));
  for (const f of ["html", "react", "svelte"] as const)
    $(`export-${f}`).onclick = () => exportCode(f);
  $("closedialog").onclick = () => { $("dialog").hidden = true; };
  select(row.id);
  if (typeof IntersectionObserver === "function") {
    new IntersectionObserver((es) => {
      seen = es[es.length - 1]!.isIntersecting; }).observe(canvas);
  }
  requestAnimationFrame(frame);
}
boot();
