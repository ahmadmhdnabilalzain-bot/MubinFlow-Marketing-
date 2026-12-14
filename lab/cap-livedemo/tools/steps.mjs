// Per-demo interaction scripts for the screenshots.
export const steps = {
  async analytics(p, shot) {
    await shot('1-initial');
    await p.getByRole('radio', { name: 'Clicks' }).click();
    await p.getByRole('button', { name: 'TikTok' }).click();
    await p.waitForTimeout(800);
    await shot('2-filtered');
    await p.getByRole('radio', { name: '7d' }).click();
    await p.waitForTimeout(800);
    await shot('3-week');
  },
};

steps.board = async (p, shot, tag) => {
  await shot('1-initial');
  if (tag === 'phone') {
    await p.selectOption('select >> nth=0', '5');
    await p.waitForTimeout(500);
    await shot('2-moved');
    return;
  }
  const card = p.locator('.post', { hasText: 'Weekend brunch' });
  const b = await card.boundingBox();
  const target = await p.locator('.col[data-day="5"]').boundingBox();
  await p.mouse.move(b.x + 40, b.y + 20);
  await p.mouse.down();
  await p.mouse.move(target.x + 60, target.y + 120, { steps: 12 });
  await p.waitForTimeout(450);
  await shot('2-dragging');
  await p.mouse.up();
  await p.waitForTimeout(500);
  await shot('3-dropped');
  const grip = p.locator('.post', { hasText: 'Poll: pick' }).locator('button');
  await grip.focus();
  await p.keyboard.press('Space');
  await p.keyboard.press('ArrowLeft');
  await p.keyboard.press('ArrowLeft');
  await p.waitForTimeout(500);
  await shot('4-keyboard');
};

steps.preview = async (p, shot) => {
  await shot('1-initial');
  await p.fill('#biz', 'Gulf Gym');
  await p.getByRole('radio', { name: 'Fitness' }).click();
  await p.getByRole('radio', { name: 'Bold' }).click();
  await p.waitForTimeout(800);
  await shot('2-gym-bold');
  await p.fill('#biz', 'واحة بلس');
  await p.getByRole('radio', { name: 'Clinic' }).click();
  await p.getByRole('radio', { name: 'Calm' }).click();
  await p.waitForTimeout(800);
  await shot('3-arabic-calm');
};
