// Demo 1 states: rest, hover, press, loading, done, error, field.
export async function PAGE1(p, { BASE, shot, mobile }) {
  await p.goto(`${BASE}/index.html`);
  await p.waitForFunction('window.__ready === true');
  await p.waitForTimeout(1500);
  await shot('rest');
  const b = p.locator('#send');
  if (!mobile) {
    const box = await b.boundingBox();
    await p.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.3);
    await p.waitForTimeout(450);
    await shot('hover');
    await p.mouse.down();
    await p.waitForTimeout(250);
    await shot('press');
    await p.mouse.up();
    await p.mouse.move(2, 2);
  }
  await b.scrollIntoViewIfNeeded();
  await b.click();
  await p.waitForTimeout(550);
  await shot('loading');
  await p.waitForTimeout(1500);
  await shot('done');
  await p.waitForTimeout(2200);
  await p.locator('#pay').click();
  await p.waitForTimeout(2600);
  await shot('error');
  await p.locator('#trn input').scrollIntoViewIfNeeded();
  await p.locator('#trn input').fill('1000000000');
  await p.waitForTimeout(500);
  await shot('field-invalid');
  await p.locator('#trn input').fill('100000000000003');
  await p.waitForTimeout(500);
  await shot('field-valid');
  await p.locator('#period').scrollIntoViewIfNeeded();
  await p.getByRole('tab', { name: 'Quarter' }).click();
  await p.waitForTimeout(700);
  await shot('switches');
}
