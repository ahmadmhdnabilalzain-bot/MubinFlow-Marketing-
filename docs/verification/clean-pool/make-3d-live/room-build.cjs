// The room's build step: fetch the pieces, lighten the maps, fetch the
// two faces, and take the still that stands while the room loads.
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
const assets = require('./assets.cjs');
const CDN = 'https://cdn.jsdelivr.net/npm/@fontsource/';
const FACES = {
  'head.woff2': 'marcellus@5.2.5/files/marcellus-latin-400-normal.woff2',
  'head-ar.woff2': 'scheherazade-new@5.2.5/files/' +
    'scheherazade-new-arabic-700-normal.woff2' };
// 1k colour stays; normal and roughness maps go to 512
function lighten(dir) {
  for (const name of fs.readdirSync(dir, { recursive: true })) {
    if (!name.endsWith('.jpg')) continue;
    const from = path.join(dir, name), to = `${from}.small.jpg`;
    const size = /_diff_/.test(name) ? 1024 : 512;
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', from, '-vf',
      `scale=${size}:-1`, '-q:v', '5', to]);
    fs.renameSync(to, from);
  }
}
module.exports = async function roomBuild(work) {
  await assets(path.join(work, 'ph'));
  lighten(path.join(work, 'ph'));
  for (const [file, at] of Object.entries(FACES)) {
    const r = await fetch(CDN + at);
    if (!r.ok) throw new Error(`${r.status} ${at}`);
    fs.writeFileSync(path.join(work, file), Buffer.from(
      await r.arrayBuffer()));
  }
};
module.exports.stills = async function stills(browser, base, work, sizes) {
  for (const [name, viewport] of Object.entries(sizes)) {
    const p = await browser.newPage({ viewport });
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.goto(`${base}room.html`);
    await p.waitForFunction(() => window.done, null, { timeout: 150000 });
    await p.waitForTimeout(1500);
    await p.screenshot({ path: `${work}/still-${name}.jpg`, type: 'jpeg',
      quality: 72 });
    await p.close();
  }
};
