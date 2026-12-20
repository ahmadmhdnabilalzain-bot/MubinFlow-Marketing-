// node record.cjs -> video/orbit-flow.mp4 (15 s, 60 fps, 1280x720)
// Steps the real prototype's clock by hand (1/60 s per frame) and grabs
// every frame, so the recording is exact. Needs the server and ffmpeg.
const { chromium } = require("playwright");
const fs = require("node:fs");
const { execFileSync } = require("node:child_process");
const dir = __dirname,
  frames = dir + "/video/frames";
fs.rmSync(frames, { recursive: true, force: true });
fs.mkdirSync(frames, { recursive: true });
const PLAN = {
  40: (p) => p.fill("#em", "maryam@noor-atelier.example"),
  80: (p) => p.click("#f1 button[type=submit]"),
  110: (p) => p.keyboard.type("482915", { delay: 0 }),
  330: (p) => p.click('a[href="#/service/0"]'),
  520: (p) => p.click('a[href="#/home"]'),
  600: (p) => p.click('a[href="#/concepts"]'),
  690: (p) => p.click('.cth[data-i="3"]'),
  740: (p) => p.click('.cth[data-i="0"]'),
  790: (p) => p.click('.cth[data-i="2"]'),
  840: (p) => p.click("#pick"),
  870: (p) => p.click("#yes"),
};
(async () => {
  const b = await chromium.launch({
    args: [
      "--use-gl=angle",
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
      "--ignore-gpu-blocklist",
    ],
  });
  const p = await b.newPage({
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 1,
  });
  await p.goto("http://localhost:5188/?lang=ar#/signin");
  await p.waitForTimeout(1500);
  await p.evaluate(() => window.__mf.manual(true));
  for (let f = 0; f < 900; f++) {
    if (PLAN[f])
      await PLAN[f](p).catch((e) =>
        console.log("act", f, e.message.slice(0, 80)),
      );
    await p.evaluate(() => window.__mf.step(1 / 60));
    await p.screenshot({
      path: `${frames}/${String(f).padStart(4, "0")}.jpg`,
      type: "jpeg",
      quality: 82,
    });
  }
  await b.close();
  execFileSync("ffmpeg", [
    "-y",
    "-loglevel",
    "error",
    "-framerate",
    "60",
    "-i",
    `${frames}/%04d.jpg`,
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-crf",
    "24",
    "-preset",
    "medium",
    "-r",
    "60",
    `${dir}/video/orbit-flow.mp4`,
  ]);
  fs.rmSync(frames, { recursive: true, force: true });
  console.log("done", fs.statSync(dir + "/video/orbit-flow.mp4").size);
})();
