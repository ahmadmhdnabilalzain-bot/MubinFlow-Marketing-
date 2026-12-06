// Draws made-up interface screens for the panel shots with Canvas 2D in
// the headless browser: a fictional advisory firm's dashboard, sample
// data only. Usage: node make-interface.cjs <folder>
const { chromium } = require("playwright-core");
const fs = require("node:fs");

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  const shots = await p.evaluate(() => {
    const W = 1200, H = 1600;
    const ink = "#e8edf5", dim = "#8b97ab", card = "#171c27", bg = "#0c1018";
    const teal = "#35c2a8", amber = "#f0b04a", blue = "#5b8def";
    const rr = (g, x, y, w, h, r, f) => {
      g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = f; g.fill();
    };
    const head = (g, title, sub) => {
      g.fillStyle = bg; g.fillRect(0, 0, W, H);
      g.fillStyle = dim; g.font = "600 34px 'DejaVu Sans', sans-serif";
      g.fillText("THARWA ADVISORY", 70, 100);
      g.fillStyle = ink; g.font = "700 84px 'DejaVu Sans', sans-serif";
      g.fillText(title, 70, 220);
      g.fillStyle = dim; g.font = "36px 'DejaVu Sans', sans-serif";
      g.fillText(sub, 70, 280);
    };
    const line = (g, x, y, w, h, c, seed) => {
      g.strokeStyle = c; g.lineWidth = 7; g.lineJoin = "round";
      g.beginPath();
      for (let i = 0; i <= 24; i++) {
        const t = i / 24;
        const v = 0.5 + 0.28 * Math.sin(t * 5 + seed) + 0.22 * t
          + 0.05 * Math.sin(t * 17 + seed * 3);
        const px = x + t * w, py = y + h - v * h * 0.85;
        i ? g.lineTo(px, py) : g.moveTo(px, py);
      }
      g.stroke();
    };
    const make = (draw) => {
      const c = document.createElement("canvas");
      c.width = W; c.height = H;
      draw(c.getContext("2d"));
      return c.toDataURL("image/png");
    };
    const overview = make((g) => {
      head(g, "Overview", "Sample data, three accounts");
      rr(g, 70, 340, 1060, 420, 40, card);
      g.fillStyle = dim; g.font = "34px 'DejaVu Sans', sans-serif";
      g.fillText("Total value", 120, 420);
      g.fillStyle = ink; g.font = "700 110px 'DejaVu Sans', sans-serif";
      g.fillText("AED 2,480,000", 120, 540);
      line(g, 120, 570, 960, 150, teal, 1);
      [["Cash", "34%", blue], ["Equity", "48%", teal],
        ["Bonds", "18%", amber]].forEach(([n, v, c], i) => {
        rr(g, 70 + i * 360, 800, 340, 250, 36, card);
        g.fillStyle = c; g.fillRect(110 + i * 360, 840, 70, 10);
        g.fillStyle = dim; g.font = "34px 'DejaVu Sans', sans-serif";
        g.fillText(n, 110 + i * 360, 920);
        g.fillStyle = ink; g.font = "700 78px 'DejaVu Sans', sans-serif";
        g.fillText(v, 110 + i * 360, 1010);
      });
      rr(g, 70, 1090, 1060, 400, 40, card);
      g.fillStyle = ink; g.font = "600 42px 'DejaVu Sans', sans-serif";
      g.fillText("Next review", 120, 1170);
      g.fillStyle = dim; g.font = "36px 'DejaVu Sans', sans-serif";
      g.fillText("Quarterly meeting, Thursday 10:00", 120, 1230);
      rr(g, 120, 1300, 420, 110, 55, teal);
      g.fillStyle = "#06201b"; g.font = "700 40px 'DejaVu Sans', sans-serif";
      g.fillText("Confirm slot", 195, 1370);
    });
    const growth = make((g) => {
      head(g, "Growth", "Twelve months, sample data");
      rr(g, 70, 340, 1060, 760, 40, card);
      for (let i = 0; i < 5; i++) {
        g.strokeStyle = "rgba(139,151,171,0.18)"; g.lineWidth = 2;
        g.beginPath(); g.moveTo(120, 420 + i * 150);
        g.lineTo(1080, 420 + i * 150); g.stroke();
      }
      line(g, 120, 400, 960, 640, blue, 2);
      line(g, 120, 400, 960, 640, teal, 4);
      g.fillStyle = ink; g.font = "700 90px 'DejaVu Sans', sans-serif";
      g.fillText("+12.4%", 120, 1000);
      [0, 1].forEach((i) => {
        rr(g, 70 + i * 540, 1140, 520, 350, 36, card);
        g.fillStyle = dim; g.font = "34px 'DejaVu Sans', sans-serif";
        g.fillText(i ? "Costs" : "Income", 110 + i * 540, 1220);
        g.fillStyle = i ? amber : teal;
        g.font = "700 76px 'DejaVu Sans', sans-serif";
        g.fillText(i ? "AED 8,200" : "AED 24,600", 110 + i * 540, 1330);
      });
    });
    const list = make((g) => {
      head(g, "Documents", "Waiting for your signature");
      ["Engagement letter", "Risk profile", "Account opening",
        "Tax residency form", "Mandate renewal"].forEach((n, i) => {
        rr(g, 70, 340 + i * 215, 1060, 190, 36, card);
        g.fillStyle = i < 2 ? amber : teal;
        g.beginPath(); g.arc(150, 435 + i * 215, 24, 0, 7); g.fill();
        g.fillStyle = ink; g.font = "600 46px 'DejaVu Sans', sans-serif";
        g.fillText(n, 210, 425 + i * 215);
        g.fillStyle = dim; g.font = "32px 'DejaVu Sans', sans-serif";
        g.fillText(i < 2 ? "Needs signature" : "Complete", 210,
          475 + i * 215);
      });
    });
    return { overview, growth, list };
  });
  fs.mkdirSync(process.argv[2], { recursive: true });
  for (const [k, v] of Object.entries(shots)) {
    fs.writeFileSync(`${process.argv[2]}/interface-${k}.png`,
      Buffer.from(v.split(",")[1], "base64"));
  }
  await b.close();
})();
