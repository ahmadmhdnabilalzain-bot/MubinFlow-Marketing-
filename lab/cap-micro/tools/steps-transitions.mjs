// Demo 2: tab slide, filter reflow, tile to detail morph.
export async function PAGE2(p, { BASE, shot }) {
  await p.goto(`${BASE}/transitions.html?slow=1`);
  await p.waitForFunction('window.__ready === true');
  await p.waitForTimeout(400);
  await shot('rest');
  await p.getByRole('tab', { name: 'Invoices' }).click();
  await p.waitForTimeout(1800);
  await shot('tab-mid');
  await p.waitForTimeout(5000);
  await p.getByRole('button', { name: 'Logistics' }).click();
  await p.waitForTimeout(2200);
  await shot('filter-mid');
  await p.waitForTimeout(5000);
  await shot('filter-done');
  await p.getByRole('button', { name: 'All', exact: true }).click();
  await p.waitForTimeout(6500);
  await p.locator('.tile[data-id="3"]').click();
  await p.waitForTimeout(2500);
  await shot('expand-mid');
  await p.waitForTimeout(5000);
  await shot('detail');
}
