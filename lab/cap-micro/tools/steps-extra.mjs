// Reduced-motion pass and the expand filmstrip frames.
export async function REDUCED(p, { BASE, shot, mobile }) {
  await p.goto(`${BASE}/index.html?motion=reduced`);
  await p.waitForFunction('window.__ready === true');
  const send = p.locator('#send');
  await send.scrollIntoViewIfNeeded();
  await send.click();
  await p.waitForTimeout(450);
  await shot('loading');
  await p.waitForTimeout(1400);
  await shot('done');
  await p.waitForTimeout(2200);
  await p.locator('#trn input').fill('10000');
  await p.waitForTimeout(450);
  await shot('field');
  await p.goto(`${BASE}/transitions.html?motion=reduced`);
  await p.waitForFunction('window.__ready === true');
  await p.getByRole('button', { name: 'Hospitality' }).click();
  await p.waitForTimeout(120);
  await shot('filter-mid');
  await p.waitForTimeout(600);
  await p.locator('.tile:visible').first().click();
  await p.waitForTimeout(90);
  await shot('route-mid');
}

export async function FILM(p, { BASE, shot, mobile }) {
  await p.goto(`${BASE}/transitions.html?slow=1`);
  await p.waitForFunction('window.__ready === true');
  await p.waitForTimeout(300);
  await p.locator('.tile[data-id="3"]').click();
  for (const [i, t] of [600, 1500, 1500, 1500].entries()) {
    await p.waitForTimeout(t);
    await shot(`f${i}`);
  }
}
