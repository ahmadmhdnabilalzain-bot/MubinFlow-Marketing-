// The one wait before a page is pictured, for every take: two pictures in
// a row, a moment apart, must be the same. A page still moving or still
// drawing (a late picture, a slow machine) is waited for; past the cap it
// is "cannot say", never a picture of wherever it happened to be.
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
