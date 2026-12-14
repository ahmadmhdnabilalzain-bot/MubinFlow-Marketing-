// Hover and focus-visible checks on interactive elements.
import { markTargets, styleSnapshot, focusVisible } from './page-fns.mjs';
import { stylesChanged } from './rules.mjs';

const CAP = 40;
const WAIT_MS = 700;
const POLL_MS = 100;

async function centre(page, id) {
  const loc = page.locator(`[data-bc-s="${id}"]`);
  await loc.scrollIntoViewIfNeeded({ timeout: 2000 });
  const box = await loc.boundingBox();
  return box && { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

// Poll until the styles differ from base, or the transition budget ends.
async function changed(page, id, base) {
  for (let t = 0; t < WAIT_MS; t += POLL_MS) {
    await page.waitForTimeout(POLL_MS);
    const now = await page.evaluate(styleSnapshot, id);
    if (stylesChanged(base, now)) return true;
  }
  return false;
}

// Wait until two snapshots in a row agree, then return the settled one.
async function settle(page, id) {
  let prev = await page.evaluate(styleSnapshot, id);
  for (let t = 0; t < WAIT_MS; t += POLL_MS) {
    await page.waitForTimeout(POLL_MS);
    const now = await page.evaluate(styleSnapshot, id);
    if (!stylesChanged(prev, now)) return now;
    prev = now;
  }
  return prev;
}

async function probe(page, id) {
  await page.mouse.move(0, 0);
  await page.keyboard.press('Escape');
  await page.evaluate(() => document.activeElement?.blur());
  const base = await settle(page, id);
  const at = await centre(page, id);
  if (!at) return null;
  await page.mouse.move(at.x, at.y);
  const hover = await changed(page, id, base);
  await page.mouse.move(0, 0);
  await settle(page, id);
  await page.keyboard.press('Shift');
  await page.locator(`[data-bc-s="${id}"]`).focus({ timeout: 2000 });
  const focus = await changed(page, id, base);
  const visible = await page.evaluate(focusVisible, id);
  return { hover, focus, visible };
}

// Returns counts, failures and a sample for the report.
export async function runStates(page) {
  const { picked, total } = await page.evaluate(markTargets, CAP);
  const fails = [];
  let tested = 0;
  for (const t of picked) {
    let r = null;
    try {
      r = await probe(page, t.id);
    } catch {
      r = null;
    }
    if (!r) continue;
    tested += 1;
    if (!r.hover || !r.focus) {
      fails.push({ label: t.label || t.group, hover: r.hover,
        focus: r.focus, focusVisible: r.visible });
    }
  }
  return { total, tested, fails };
}
