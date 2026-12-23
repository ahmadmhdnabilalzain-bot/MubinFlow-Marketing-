// Stand-in player for the live proof: lottie-web in headless Chromium,
// one transparent PNG per frame. cm-vb-lottie-in is the real player and
// replaces this once it is merged. LOTTIE_JS names the lottie.min.js.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";

const DIR = join(import.meta.dirname, "..", "..", "..", "lab", "cap-map",
  "video-b", "cm-vb-lottie-out");
const lib = readFileSync(process.env.LOTTIE_JS!, "utf8");

async function play(name: string, step: number): Promise<number> {
  const data = JSON.parse(readFileSync(join(DIR, `${name}.json`), "utf8"));
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: data.w, height: data.h } });
  await pg.setContent(`<body style="margin:0;background:transparent">
    <div id="c" style="width:${data.w}px;height:${data.h}px"></div>`);
  await pg.addScriptTag({ content: lib });
  await pg.evaluate((d) => {
    (window as never as { a: unknown }).a = (window as never as {
      lottie: { loadAnimation: (o: unknown) => unknown } }).lottie
      .loadAnimation({ container: document.getElementById("c"),
        renderer: "svg", loop: false, autoplay: false, animationData: d });
  }, data);
  mkdirSync(join(DIR, "frames", name), { recursive: true });
  let n = 0;
  for (let f = 0; f < data.op; f += step) {
    await pg.evaluate((k) => (window as never as { a: { goToAndStop:
      (f: number, isFrame: boolean) => void } }).a.goToAndStop(k, true), f);
    const png = await pg.screenshot({ omitBackground: true });
    writeFileSync(join(DIR, "frames", name,
      `${String(f).padStart(3, "0")}.png`), png);
    n++;
  }
  await b.close();
  return n;
}

for (const [name, step] of [["loader", 1], ["tick", 1], ["word", 1]] as const) {
  console.log(`${name}: ${await play(name, step)} frames`);
}
