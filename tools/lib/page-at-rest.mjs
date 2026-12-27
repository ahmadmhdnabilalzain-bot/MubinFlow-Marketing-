// The one wait before a page is pictured, for every take: two pictures in
// a row, a moment apart, must be the same. A page still moving or still
// drawing (a late picture, a slow machine) is waited for; past the cap it
// is "cannot say", never a picture of wherever it happened to be.
/** The browser every take is made in paints the same way each time: in
 * software, one raster thread, no part repainted on its own, no picture
 * decoded after the frame, one colour profile. */
export const STEADY = ['--disable-gpu', '--disable-partial-raster',
  '--num-raster-threads=1', '--disable-checker-imaging',
  '--disable-image-animation-resync', '--disable-threaded-animation',
  '--disable-threaded-scrolling', '--disable-lcd-antialiasing',
  '--disable-skia-runtime-opts', '--force-color-profile=srgb'];

const APART = 250;
const MOST = 40;

/** The picture of a page at rest. `shoot()` takes one; its bytes. */
export async function pictureAtRest(page, shoot) {
  let last = await shoot();
  for (let n = 0; n < MOST; n += 1) {
    // the machine's own time: the page's clock stands still
    await page.waitForTimeout(APART);
    const now = await shoot();
    if (now.equals(last)) return now;
    last = now;
  }
  throw Object.assign(new Error('a page does not come to rest: its picture '
    + `still changes after ${MOST * APART / 1000} s`), { unrested: true });
}
