// The states of each form element for the picture sheet, made with real
// input events. Run: node --import tsx <this file> <out dir>
import { card, renderSheet, type Shot } from "../check";
import type { Page } from "playwright-core";
import { UNIT } from "./unit";
import { FORM_ELEMENTS } from "./specs";

async function states(p: Page, id: string): Promise<Shot[]> {
  const q = (s: string) => p.locator(`[data-spec=${id}] ${s}`);
  const shots: Shot[] = [await card(p, id, "rest")];
  const more = async (what: string, act: () => Promise<void>) => {
    await act(); await p.waitForTimeout(350);
    shots.push(await card(p, id, what));
  };
  if (id === "text-field") await more("hover", () => q("input").first()
    .hover());
  if (id === "text-field") await more("focus, typed", async () => {
    await q("input").first().focus(); await p.keyboard.type("Layla Al"); });
  if (id === "otp-input") await more("typed 4 2 7", async () => {
    await q("input").first().focus(); await p.keyboard.type("427"); });
  if (id === "phone-field") await more("typed, shaped", async () => {
    await q("input").first().focus(); await p.keyboard.type("501234567"); });
  if (id === "switch") await more("pressed", async () => {
    const b = await q("button").boundingBox();
    await p.mouse.move(b!.x + b!.width / 2, b!.y + b!.height / 2);
    await p.mouse.down(); });
  if (id === "switch") await more("off", async () => { await p.mouse.up(); });
  if (id === "checkbox") await more("hover", () => q("input").nth(1)
    .hover());
  if (id === "segmented") await more("second chosen", () => q("label")
    .nth(1).click());
  if (id === "range") await more("moved to the end", async () => {
    await q("input").focus(); await p.keyboard.press("End"); });
  if (id === "stepper") await more("plus pressed", () => q("button")
    .nth(1).click());
  return shots;
}

await renderSheet({ entry: UNIT.entry, slug: "forms",
  items: FORM_ELEMENTS.map((s) => ({ id: s.id, name: s.name })), states },
process.argv[2] ?? "/tmp/sheet");
console.log("sheets done");
