// The sizes a visit can take. The screen is always 2560 x 1440 pixels;
// a desktop page is 1920 x 1080 as on a person's large screen. `rect` is
// the part of the screen the page fills, in screen pixels.
export const SCREEN = { w: 2560, h: 1440 };
export const BROWSER_SCALE = 4 / 3;

const PHONE_UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) '
  + 'AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 '
  + 'Mobile Safari/537.36';

const TABLET_UA = 'Mozilla/5.0 (Linux; Android 14; SM-X710) '
  + 'AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 '
  + 'Safari/537.36';

export const MODES = {
  desktop: { css: { w: 1920, h: 1080 }, look: 1280, touch: false,
    emulate: null },
  desktop1080: { css: { w: 1440, h: 810 }, look: 1280, touch: false,
    emulate: { width: 1440, height: 810, deviceScaleFactor: 0,
      mobile: false } },
  phone: { css: { w: 390, h: 844 }, look: 390, touch: true,
    // the screen is told too, upright: a site that reads it (not only
    // the page size) must see a phone held tall
    emulate: { width: 390, height: 844, deviceScaleFactor: 3,
      mobile: true, screenWidth: 390, screenHeight: 844,
      screenOrientation: { type: 'portraitPrimary', angle: 0 } },
    ua: PHONE_UA },
  tablet: { css: { w: 768, h: 1024 }, look: 768, touch: true,
    emulate: { width: 768, height: 1024, deviceScaleFactor: 2,
      mobile: true, screenWidth: 768, screenHeight: 1024,
      screenOrientation: { type: 'portraitPrimary', angle: 0 } },
    ua: TABLET_UA },
};

const even = (n) => Math.round(n / 2) * 2;

/** The screen pixels the page fills: what is recorded and looked at. */
export function rect(mode) {
  const { css } = MODES[mode];
  return { w: even(css.w * BROWSER_SCALE), h: even(css.h * BROWSER_SCALE) };
}

/** A point of the last picture (`look` wide) as screen pixels. */
export function toScreen(mode, x, y) {
  const k = rect(mode).w / MODES[mode].look;
  return { x: Math.round(x * k), y: Math.round(y * k) };
}

/** A point of the last picture as page (CSS) pixels. */
export function toPage(mode, x, y) {
  const k = MODES[mode].css.w / MODES[mode].look;
  return { x: Math.round(x * k), y: Math.round(y * k) };
}

/** Puts the page into a mode (also run on every new tab). */
export async function applyMode(send, mode) {
  const m = MODES[mode];
  if (m.emulate) {
    await send('Emulation.setDeviceMetricsOverride', m.emulate);
  } else await send('Emulation.clearDeviceMetricsOverride');
  await send('Emulation.setTouchEmulationEnabled',
    { enabled: m.touch, maxTouchPoints: m.touch ? 5 : 1 });
  await send('Emulation.setUserAgentOverride',
    { userAgent: m.ua ?? '' });
}
