// Five made-up first screens for the bakery's concept page, drawn as
// HTML with our own sample photographs and shot in the same browser.
type Browser = import("playwright").Browser;

export const LOOKS = [
  { bg: "#f6efe4", ink: "#2f2016", accent: "#a4532a", art: 1,
    head: "Out of the oven at seven", cta: "See today's bake" },
  { bg: "#1f2a24", ink: "#f3ede1", accent: "#d9a441", art: 2,
    head: "Order today, collect warm", cta: "Order for pickup" },
  { bg: "#efe2cf", ink: "#3a2314", accent: "#7d3b1d", art: 3,
    head: "Slow dough, proper crust", cta: "Visit the counter" },
  { bg: "#f7f3ef", ink: "#2b2430", accent: "#8c3f5b", art: 4,
    head: "Cakes made for your table", cta: "Plan your cake" },
  { bg: "#2f1d16", ink: "#f6e9da", accent: "#c2703d", art: 2,
    head: "Your morning table", cta: "Find us" }];

export const page = (l: (typeof LOOKS)[number], i: number, src: string) =>
  `<!doctype html><meta charset="utf-8"><body style="margin:0;width:1200px;`
  + `height:900px;background:${l.bg};color:${l.ink};font:22px Georgia,serif">`
  + `<header style="display:flex;justify-content:space-between;padding:36px `
  + `56px;font-weight:700"><span>Kestrel Bakery</span><span style="font:`
  + `600 18px system-ui">Menu &nbsp; Cakes &nbsp; Visit</span></header>`
  + `<main style="display:flex;flex-direction:${i % 2 ? "row-reverse"
    : "row"};gap:48px;padding:40px 56px"><section style="flex:1;padding-top:`
  + `90px"><h1 style="font-size:76px;line-height:1.04;margin:0 0 28px">`
  + `${l.head}</h1><p style="margin:0 0 40px;font:22px/1.5 system-ui">`
  + `Bread, pastries and cakes, baked each morning in Dubai.</p><span style=`
  + `"background:${l.accent};color:#fff;padding:18px 34px;border-radius:`
  + `40px;font:600 20px system-ui">${l.cta}</span></section><img src="${src}"`
  + ` style="width:540px;height:660px;object-fit:cover;border-radius:${i % 2
    ? "24px" : "270px 270px 24px 24px"}"></main>`;

export async function conceptShots(browser: Browser,
  art: (n: number) => Buffer): Promise<Buffer[]> {
  const p = await browser.newPage({ viewport: { width: 1200,
    height: 900 } });
  const out: Buffer[] = [];
  for (const [i, l] of LOOKS.entries()) {
    await p.setContent(page(l, i, "data:image/jpeg;base64,"
      + art(l.art).toString("base64")), { waitUntil: "load" });
    out.push(await p.screenshot());
  }
  await p.close();
  return out;
}
