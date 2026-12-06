// Draws the demo label texture with Canvas 2D in the headless browser.
// A made-up brand: the file is generated here, no third-party artwork.
const { chromium } = require("playwright-core");
const fs = require("node:fs");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  const url = await p.evaluate(() => {
    const W = 2048, H = 910;
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const g = c.getContext("2d");
    g.fillStyle = "#143d34"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#e9dcc3"; g.fillRect(0, 0, W, 34); g.fillRect(0, H - 34, W, 34);
    g.strokeStyle = "#c79a4a"; g.lineWidth = 6;
    g.strokeRect(60, 70, W - 120, H - 140);
    g.fillStyle = "#c79a4a";
    for (let i = 0; i < 3; i++) {
      g.beginPath(); g.arc(W / 2 + (i - 1) * 110, 210, 26, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = "#e9dcc3"; g.textAlign = "center";
    g.font = "bold 190px Georgia, 'DejaVu Serif', serif";
    g.fillText("NORTH SLOPE", W / 2, 470);
    g.font = "92px Georgia, 'DejaVu Serif', serif";
    g.fillText("SINGLE ORIGIN COFFEE", W / 2, 600);
    g.fillStyle = "#c79a4a"; g.fillRect(W / 2 - 300, 650, 600, 6);
    g.fillStyle = "#e9dcc3";
    g.font = "64px 'DejaVu Sans', sans-serif";
    g.fillText("MEDIUM ROAST  ·  WHOLE BEAN  ·  250 g", W / 2, 760);
    g.font = "bold 120px Georgia, serif";
    g.fillText("N", 230, 520); g.fillText("S", W - 230, 520);
    return c.toDataURL("image/png");
  });
  fs.writeFileSync(process.argv[2], Buffer.from(url.split(",")[1], "base64"));
  await b.close();
})();
