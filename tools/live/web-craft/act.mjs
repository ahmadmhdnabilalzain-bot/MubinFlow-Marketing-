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
  'finish-picker': click('#blk [role=radio]', 2),
  'coverflow-stage': click('#blk [data-by="1"]'),
  'swipe-deck': click('#blk [data-by="1"]'),
  'column-towers': (pg) => pg.locator('#blk tbody tr').nth(2).hover(),
  'ring-share': (pg) => pg.locator('#blk li').nth(1).hover(),
  'copy-card': click('#blk dl button', 0),
  'visit-planner': click('#blk ul button', 2),
  'enquiry-tray': click('#blk li button', 1),
  'step-wizard': click('#blk .mfc-nav button', 1),
  'chat-answers': click('#blk .mfc-asks button', 2),
  'countdown-tiles': (pg) => pg.waitForTimeout(600),
  'wheel-picker': click('#blk [role=option]', 2),
  'scroll-deck': (pg) => pg.mouse.wheel(0, 900),
  'fold-panels': (pg) => pg.locator('#blk > button').click(),
  'page-book': click('#blk [data-by="1"]'),
  'depth-window': (pg) => pg.mouse.move(150, 400),
  'floor-index': click('#blk .mfc-tower-cut button', 1),
  'spin-viewer': async (pg) => {
    await pg.locator('#blk input[type=range]').fill('3');
  },
  'filter-shuffle': click('#blk .mfc-chips button', 2),
  'cube-turn': click('#blk [data-by="1"]'),
  'orbit-ring': click('#blk [data-by="1"]'),
  'flip-board': (pg) => pg.locator('#blk > button').click(),
  'sort-table': click('#blk thead button', 1),
  'iso-stack': click('#blk li > button', 2),
  'depth-timeline': (pg) => pg.mouse.wheel(0, 500),
  'dial-select': click('#blk [role=tab]', 2),
  'tilt-tabs': click('#blk [role=tab]', 1),
  'loupe-glass': (pg) => pg.locator('#blk .mfc-lens-on').hover(
    { position: { x: 60, y: 90 } }),
  'hotspot-picture': click('#blk .mfc-dot', 2),
};
