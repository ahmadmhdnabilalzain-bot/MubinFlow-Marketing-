// Interaction probe: does the stage change on load, hover, click, drag
// and scroll? Measured by comparing stage pictures (mean pixel change).
export async function diff(page, a, b) {
  return page.evaluate(async ([x, y]) => {
    const img = async (s) => {
      const bin = Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
      const bm = await createImageBitmap(new Blob([bin],
        { type: 'image/png' }));
      const c = new OffscreenCanvas(128, 128);
      const g = c.getContext('2d'); g.drawImage(bm, 0, 0, 128, 128);
      return g.getImageData(0, 0, 128, 128).data;
    };
    const [p, q] = [await img(x), await img(y)];
    let n = 0;
    for (let i = 0; i < p.length; i += 4) {
      const d = Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1])
        + Math.abs(p[i + 2] - q[i + 2]);
      if (d > 48) n++;
    }
    return +(n / (p.length / 4) * 100).toFixed(3);
  }, [a.toString('base64'), b.toString('base64')]);
}

/** The canvas when there is one, else the viewport right of the rail. */
async function stage(page) {
  const h = await page.$('canvas');
  const box = h ? await h.boundingBox() : null;
  if (box && box.width > 40) return { box, snap: () => h.screenshot() };
  const vp = page.viewportSize();
  const clip = { x: 320, y: 60, width: vp.width - 340, height: vp.height - 80 };
  return { box: clip, snap: () => page.screenshot({ clip }), area: true };
}

export async function probeStage(page) {
  const st = await stage(page);
  const { box } = st;
  const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
  const snap = st.snap;
  const out = { stage: st.area ? 'area' : 'canvas', size: [Math.round(box.width),
    Math.round(box.height)] };
  const s0 = await snap(); await page.waitForTimeout(900);
  const s1 = await snap(); out.onLoad = await diff(page, s0, s1);
  await page.mouse.move(box.x + 5, box.y + 5);
  const s2 = await snap();
  await page.mouse.move(cx, cy, { steps: 12 }); await page.waitForTimeout(150);
  await page.mouse.move(cx + box.width / 4, cy, { steps: 8 });
  const s3 = await snap(); out.hover = await diff(page, s2, s3);
  await page.mouse.click(cx, cy); await page.waitForTimeout(250);
  out.click = await diff(page, s3, await snap());
  const s4 = await snap();
  await page.mouse.move(cx, cy); await page.mouse.down();
  await page.mouse.move(cx + box.width / 3, cy + 30, { steps: 10 });
  await page.mouse.up();
  out.drag = await diff(page, s4, await snap());
  const s5 = await snap();
  await page.mouse.wheel(0, 400); await page.waitForTimeout(300);
  out.scroll = await diff(page, s5, await snap());
  return out;
}

/** Percent of the stage that changed; above this it counts as moving. */
export const MOVED_PCT = 0.05;

/** Click Export once: a download, or what the page shows instead. */
export async function exportProbe(page) {
  const btn = page.getByRole('button', { name: /^Export/ }).first();
  if (!(await btn.count())) return { export: 'none' };
  const lines = () => page.evaluate(() => document.body.innerText
    .split('\n').map((l) => l.trim()).filter(Boolean));
  const before = new Set(await lines());
  let file = null;
  page.once('download', (d) => { file = d.suggestedFilename(); });
  await btn.click({ timeout: 3000 }).catch(() => {});
  await page.waitForTimeout(1800);
  const added = (await lines()).filter((l) => !before.has(l));
  await page.keyboard.press('Escape');
  return { export: file ? 'download' : 'shows', file,
    shown: added.slice(0, 60) };
}
