// Fetch the CC0 pieces from Poly Haven at build time, and check each one.
// node assets.cjs <folder> [--write]   (--write records new checksums)
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const PIECES = ['painted_plaster_wall', 'wood_cabinet_worn_long',
  'vintage_wooden_drawer_01', 'brass_goblets', 'brass_diya_lantern',
  'ceramic_vase_02', 'brass_vase_03'];
const PINS = path.join(__dirname, 'assets.sha256');
const get = async (url) => {
  const r = await fetch(url, { headers: { 'user-agent': 'site-build/1.0' } });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return Buffer.from(await r.arrayBuffer());
};
module.exports = async function assets(dir, write = false) {
  const pins = new Map(fs.existsSync(PINS) ? fs.readFileSync(PINS, 'utf8')
    .trim().split('\n').map((l) => l.split(/ +/).reverse()) : []);
  const seen = [];
  for (const id of PIECES) {
    const list = JSON.parse(await get(
      `https://api.polyhaven.com/files/${id}`)).gltf['1k'].gltf;
    const files = [[`${id}.gltf`, list.url], ...Object.entries(list.include)
      .map(([name, v]) => [name, v.url])];
    for (const [name, url] of files) {
      const key = `${id}/${name}`, to = path.join(dir, key);
      const bytes = fs.existsSync(to) ? fs.readFileSync(to) : await get(url);
      const sum = crypto.createHash('sha256').update(bytes).digest('hex');
      if (!write && pins.get(key) !== sum) throw new Error(`changed: ${key}`);
      seen.push(`${sum}  ${key}`);
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.writeFileSync(to, bytes);
    }
  }
  if (write) fs.writeFileSync(PINS, `${seen.sort().join('\n')}\n`);
};
if (require.main === module) {
  module.exports(process.argv[2], process.argv.includes('--write'));
}
