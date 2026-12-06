// Measures the Arabic-to-Latin body ink ratio with the loaded fonts.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..', 'public', 'fonts');
const b64 = (f) => fs.readFileSync(path.join(dir, f)).toString('base64');

const html = `<style>
@font-face{font-family:L;font-weight:700;src:url(data:font/woff2;base64,${b64(
  'ibm-plex-sans-latin-700-normal.woff2',
)})}
@font-face{font-family:A;font-weight:700;src:url(data:font/woff2;base64,${b64(
  'ibm-plex-sans-arabic-arabic-700-normal.woff2',
)})}
</style><canvas id=c width=900 height=400></canvas>`;

const measure = `async (args) => {
  await document.fonts.load('700 200px L');
  await document.fonts.load('700 200px A');
  const c = document.getElementById('c'); const g = c.getContext('2d');
  const ink = (font, text) => {
    g.clearRect(0,0,900,400); g.font = font; g.fillStyle='#000';
    g.textBaseline='alphabetic'; g.fillText(text, 20, 280);
    const d = g.getImageData(0,0,900,400).data; let top=400, bot=0;
    for (let y=0;y<400;y++) for (let x=0;x<900;x++)
      if (d[(y*900+x)*4+3]>128) { top=Math.min(top,y); bot=Math.max(bot,y); }
    return bot-top+1;
  };
  const A = '700 200px A';
  return { latinX: ink('700 200px L','xzvwo'), arBody: ink(A,'ممممم'),
    arBody2: ink(A,'سسسس'), arBody3: ink(A,'نننن') };
}`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.setContent(html);
  const r = await p.evaluate(`(${measure})()`);
  console.log(JSON.stringify(r));
  console.log('ratio (arBody2 / latinX)', (r.arBody2 / r.latinX).toFixed(3));
  await b.close();
})();
