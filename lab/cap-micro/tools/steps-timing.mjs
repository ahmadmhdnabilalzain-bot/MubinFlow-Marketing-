// Demo 3: scale table mid-run, meter good, meter bad.
export async function PAGE3(p, { BASE, shot, mobile }) {
  await p.goto(`${BASE}/timing.html`);
  await p.waitForFunction('window.__ready === true');
  await p.waitForTimeout(500);
  await shot('rest');
  await p.locator('#replay').click();
  await p.waitForTimeout(220);
  await shot('bars-mid');
  await p.locator('#demo').scrollIntoViewIfNeeded();
  await p.locator('#demo').click();
  await p.waitForTimeout(1800);
  await shot('meter-good');
  await p.locator('#block').click();
  await p.waitForTimeout(900);
  await shot('meter-bad');
  if (mobile) return;
  await p.locator('#reduce').scrollIntoViewIfNeeded();
  await p.locator('#reduce').click();
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.locator('#replay').click();
  await p.waitForTimeout(150);
  await shot('reduced-bars');
}
