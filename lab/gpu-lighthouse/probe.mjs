import { chromium } from 'playwright'; import fs from 'node:fs';
const sets = [
 ['--use-gl=angle','--use-angle=gl-egl'],
 ['--use-gl=egl'],
 ['--use-angle=vulkan','--enable-features=Vulkan','--use-gl=angle'],
 ['--use-gl=angle','--use-angle=gl'],
];
const base = ['--no-sandbox','--ignore-gpu-blocklist','--enable-gpu-rasterization','--enable-unsafe-swiftshader=false'];
const res = [];
for (const s of sets) {
  let r = null;
  try {
    const b = await chromium.launch({ headless: true, args: [...base, ...s] });
    const p = await b.newPage();
    r = await p.evaluate(() => { const c = document.createElement('canvas'); const g = c.getContext('webgl2') || c.getContext('webgl'); if (!g) return { gl: false }; const e = g.getExtension('WEBGL_debug_renderer_info'); return { gl: true, renderer: e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER), vendor: e ? g.getParameter(e.UNMASKED_VENDOR_WEBGL) : '' }; }); // ui-bans-allow: webgl-budget (probe reads the renderer only)
    try { await p.goto('chrome://gpu'); await p.waitForTimeout(1500);
      r.gpuPage = (await p.evaluate(() => document.body.innerText)).split('\n').filter((l) => /GL_RENDERER|WebGL:|Rasterization|Canvas:|GL_VENDOR|ANGLE/i.test(l)).slice(0, 12); } catch { r.gpuPage = ['chrome://gpu not reachable headless'];}
    await b.close();
  } catch (e) { r = { error: String(e.message).slice(0, 160) }; }
  res.push({ flags: s, ...r });
}
fs.writeFileSync(process.argv[2], JSON.stringify(res, null, 1));
const win = res.find((x) => x.gl && /nvidia|l4/i.test(x.renderer ?? ''));
fs.writeFileSync('/srv/gpuflags.json', JSON.stringify(['--headless=new', ...base, ...(win ? win.flags : [])]));
fs.writeFileSync('/srv/gpuok', win ? 'yes' : 'no');
