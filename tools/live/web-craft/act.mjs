// What a visitor does with each craft block: used by the pictures and by
// the test that each one moves.
const click = (sel, n = 0) => (pg) => pg.locator(sel).nth(n).click();

export const ACT = {
  'drawer-menu': click('#blk .mfc-burger'),
  'command-find': click('#blk .mfc-ask'),
  'shrink-header': (pg) => pg.mouse.wheel(0, 600),
  'bottom-sheet': click('#blk > div > button, #blk > button'),
  'peek-card': (pg) => pg.locator('#blk a').nth(1).hover(),
  'card-expand': click('#blk article button', 1),
  'lightbox-flight': click('#blk figure > button', 2),
  'coverflow-stage': click('#blk [data-by="1"]'),
  'swipe-deck': click('#blk [data-by="1"]'),
  'filter-shuffle': click('#blk .mfc-chips button', 2),
};
