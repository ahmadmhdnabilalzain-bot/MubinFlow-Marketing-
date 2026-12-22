// Five made-up first screens for the tea house's concept page, drawn as
// HTML with our own sample photographs and shot in the same browser.
type Browser = import("playwright").Browser;

export const LOOKS = [
  { bg: "#f4f1e8", ink: "#24301f", accent: "#5c7a3a", art: 1,
    head: "Tea, without the hurry", cta: "See today's leaves" },
  { bg: "#1d2622", ink: "#eef0e6", accent: "#b7a266", art: 2,
    head: "One cup, poured slowly", cta: "Book a table" },
  { bg: "#efe6d8", ink: "#33261a", accent: "#8a5a2b", art: 3,
    head: "Sit down to a full pot", cta: "Visit the majlis" },
  { bg: "#f6f5f1", ink: "#1f2a30", accent: "#3f6b73", art: 1,
    head: "This season's leaves", cta: "Shop the shelf" },
  { bg: "#2a1f18", ink: "#f3e8da", accent: "#b9733c", art: 3,
    head: "An evening at the table", cta: "Find us" }];

export const page = (l: (typeof LOOKS)[number], i: number, src: string) =>
  `<!doctype html><meta charset="utf-8"><body style="margin:0;width:1200px;`
  + `height:900px;background:${l.bg};color:${l.ink};font:22px Georgia,serif">`
  + `<header style="display:flex;justify-content:space-between;padding:36px `
  + `56px;font-weight:700"><span>Majlis Tea House</span><span style="font:`
  + `600 18px system-ui">Menu &nbsp; Teas &nbsp; Visit</span></header>`
  + `<main style="display:flex;flex-direction:${i % 2 ? "row-reverse"
    : "row"};gap:48px;padding:40px 56px"><section style="flex:1;padding-top:`
  + `90px"><h1 style="font-size:76px;line-height:1.04;margin:0 0 28px">`
  + `${l.head}</h1><p style="margin:0 0 40px;font:22px/1.5 system-ui">`
  + `Loose-leaf tea, brewed at your table in Dubai.</p><span style=`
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
