// Draws the demo label texture with Canvas 2D in the headless browser.
// A made-up brand: the file is generated here, no third-party artwork.
const { chromium } = require("playwright-core");
const fs = require("node:fs");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  const url = await p.evaluate(() => {
    const W = 2048, H = 910, cx = W / 2;
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const g = c.getContext("2d");
    const gold = "#c79a4a", cream = "#e9dcc3";
    g.fillStyle = "#143d34"; g.fillRect(0, 0, W, H);
    // Quiet pattern round the back: fine vertical rules and dots.
    g.strokeStyle = "rgba(233,220,195,0.07)"; g.lineWidth = 3;
    for (let x = 0; x < W; x += 34) {
      g.beginPath(); g.moveTo(x, 90); g.lineTo(x, H - 90); g.stroke();
    }
    g.fillStyle = cream; g.fillRect(0, 0, W, 34); g.fillRect(0, H - 34, W, 34);
    g.fillStyle = gold; g.fillRect(0, 34, W, 6); g.fillRect(0, H - 40, W, 6);
    // The face: everything the eye must read sits within a third of the
    // circumference, so a can facing the camera shows it whole.
    const fw = 690;
    g.fillStyle = "#143d34"; g.fillRect(cx - fw / 2, 60, fw, H - 120);
    g.strokeStyle = gold; g.lineWidth = 5;
    g.strokeRect(cx - fw / 2 + 14, 78, fw - 28, H - 156);
    g.fillStyle = gold;
    for (let i = 0; i < 3; i++) {
      g.beginPath(); g.arc(cx + (i - 1) * 56, 150, 15, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = cream; g.textAlign = "center";
    g.font = "bold 150px Georgia, 'DejaVu Serif', serif";
    g.fillText("NORTH", cx, 330); g.fillText("SLOPE", cx, 480);
    g.fillStyle = gold; g.fillRect(cx - 190, 530, 380, 5);
    g.fillStyle = cream;
    g.font = "62px Georgia, 'DejaVu Serif', serif";
    g.fillText("SINGLE ORIGIN", cx, 620);
    g.font = "44px 'DejaVu Sans', sans-serif";
    g.fillText("MEDIUM ROAST", cx, 710);
    g.fillText("WHOLE BEAN \u00b7 250 g", cx, 770);
    return c.toDataURL("image/png");
  });
  fs.writeFileSync(process.argv[2], Buffer.from(url.split(",")[1], "base64"));
  await b.close();
})();
