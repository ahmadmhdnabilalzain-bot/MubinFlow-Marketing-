// Hover and focus-visible checks on interactive elements.
import { styleSnapshot, focusVisible } from './page-fns.mjs';
import { stylesChanged } from './rules.mjs';
import { markTargets, aimMarked, CTRL_HELPERS } from './page-ui.mjs';
import { inPage } from './arabic.mjs';

const CAP = 40;
const WAIT_MS = 700;
const POLL_MS = 100;

// Bring the control to mid-screen in the page itself: Playwright's
// own scroll waits for stability and fails on animated or custom
// scrolling pages.
async function centre(page, id) {
  await page.evaluate((i) => document.querySelector(`[data-bc-s="${i}"]`)
    ?.scrollIntoView({ block: 'center', inline: 'nearest',
      behavior: 'instant' }), id);
  await page.waitForTimeout(POLL_MS);
  return inPage(page, aimMarked, CTRL_HELPERS, id);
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

// Pixels of the padded box, or null while something behind it moves.
async function still(page, clip) {
  const a = await page.screenshot({ clip });
  await page.waitForTimeout(POLL_MS);
  const b = await page.screenshot({ clip });
  return a.equals(b) ? a : null;
}

// Styles first; when they agree, a ring or glow drawn by a pseudo
// element or a parent still shows up as changed pixels.
async function differs(page, id, base, shot, clip) {
  if (await changed(page, id, base)) return true;
  if (!shot) return false;
  const now = await page.screenshot({ clip });
  return !now.equals(shot);
}

// A pointer-reactive background (a canvas that follows the mouse)
// changes the box with no control involved: then pixels prove nothing.
async function reliable(page, at, shot) {
  if (!shot) return null;
  const vp = page.viewportSize();
  const x = at.x < vp.width / 2 ? vp.width - 4 : 4;
  const y = at.y < vp.height / 2 ? vp.height - 4 : 4;
  await page.mouse.move(x, y);
  await page.waitForTimeout(250);
  const far = await page.screenshot({ clip: at.clip });
  await page.mouse.move(0, 0);
  return far.equals(shot) ? shot : null;
}

async function probe(page, id) {
  await page.mouse.move(0, 0);
  await page.keyboard.press('Escape');
  await page.evaluate(() => document.activeElement?.blur());
  const base = await settle(page, id);
  const at = await centre(page, id);
  if (!at || !at.on) return null;
  const shot = await reliable(page, at, await still(page, at.clip));
  await page.mouse.move(at.x, at.y);
  const hover = await differs(page, id, base, shot, at.clip);
  await page.mouse.move(0, 0);
  await settle(page, id);
  await page.keyboard.press('Shift');
  await page.evaluate((i) => document.querySelector(
    `[data-bc-s="${i}"]`)?.focus(), id);
  const focus = await differs(page, id, base, shot, at.clip);
  const visible = await page.evaluate(focusVisible, id);
  return { hover, focus, visible };
}

// Returns counts, failures and a sample for the report.
export async function runStates(page) {
  const { picked, total } = await inPage(
    page, markTargets, CTRL_HELPERS, CAP);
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
