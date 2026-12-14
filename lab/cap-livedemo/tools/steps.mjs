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
