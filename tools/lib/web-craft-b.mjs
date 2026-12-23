// Craft blocks, second group: solids, living tables, depth that explains,
// choosing and looking closer. Adapters in web-runtime/craft/.
import { block, num } from './web-craft-kit.mjs';

export const CRAFT_B = [
  block('cube-turn', { adapter: ['craft/solid.ts', 'cubeTurn'], bytes: 2600,
    what: 'Four faces of one cube, turned a quarter at a time by drag, keys '
      + 'or arrows, the next face lit as it arrives.',
    use: 'exactly four equal things belong together (four seasons of work, '
      + 'four rooms, four ways to order).',
    not: 'there are more or fewer than four, or a face needs long text.',
    still: 'The next face is shown at once.',
    rtl: 'The cube turns the mirrored way and arrows swap.',
    fallback: 'The four parts one after another.',
    hint: 'exactly four <article> children, each a short <h3> and <p>, an '
      + '<img> optional; data-label="(name of the set)"' }),
  block('orbit-ring', { adapter: ['craft/solid.ts', 'orbitRing'],
    bytes: 2700,
    what: 'Pictures standing round a ring seen slightly from above; the ring '
      + 'turns and the far ones fall into shade.',
    use: 'a collection of six to twelve upright pictures that feel like one '
      + 'family (finishes, pieces, plates).',
    not: 'there are fewer than five, or each needs to be read carefully.',
    still: 'The ring is turned without movement.',
    rtl: 'The order runs the mirrored way round.',
    fallback: 'The pictures in order.', needs: ['picture'],
    hint: 'five to twelve <figure> children, each <img src alt width height>'
      + ' and <figcaption>; data-label="(name of the set)"' }),
  block('flip-board', { adapter: ['craft/board.ts', 'flipBoard'],
    what: 'A dark board whose rows turn over piece by piece, like a station '
      + 'departure board; Arabic turns word by word so letters stay joined.',
    use: 'a short timetable or list that changes by day (classes, sittings, '
      + 'sailings, sessions) as the client filed it.',
    not: 'the list is long, or prices are to be compared (use a price list).',
    still: 'The rows are shown, unmoved.',
    rtl: 'Columns start on the right.', fallback: 'The table as written.',
    hint: 'the mount holds one <table> with <caption>, <thead> and <tbody>, '
      + 'at most four columns; data-label="(words of the replay button)"' }),
  block('sort-table', { adapter: ['craft/board.ts', 'sortTable'],
    what: 'A quiet table whose column headings sort it, the rows gliding to '
      + 'their new places.',
    use: 'five or more rows of facts a visitor weighs by different columns '
      + '(plot, size, date).',
    not: 'the order of rows carries meaning, or there are two or three rows.',
    still: 'Rows change place at once.',
    rtl: 'Columns start on the right; Arabic digits sort as numbers.',
    fallback: 'The table as written.',
    hint: 'one <table> with <thead> and <tbody> of at least four rows; put '
      + 'only facts the client gave' }),
  block('iso-stack', { adapter: ['craft/depth.ts', 'isoStack'], bytes: 2800,
    what: 'Layers of an offer drawn as isometric slabs that part when seen; '
      + 'choosing a layer lifts its slab and opens its words.',
    use: 'the service is built in layers or stages that sit on one another '
      + '(a build-up, a care plan, what is inside).',
    not: 'the items are unrelated, or there are more than six.',
    still: 'The slabs stand apart, unmoving.',
    rtl: 'The slabs face the other way and words sit on the right.',
    fallback: 'The numbered list with every description.',
    hint: 'one <ol> of three to six <li>, top layer first, each <h3> and '
      + '<p>' }),
  block('depth-timeline', { adapter: ['craft/depth.ts', 'depthTimeline'],
    what: 'Dated milestones that swing forward out of depth as the reader '
      + 'reaches them, while the line beside them fills.',
    use: 'the client has a true history or a project plan of three or more '
      + 'dated steps.',
    not: 'no dates were filed (never make any up), or the page is short.',
    still: 'All milestones stand in place and the line is full.',
    rtl: 'The line runs down the right.',
    fallback: 'The ordered list as written.',
    hint: 'one <ol> of three or more <li>, each <time>, <h3> and <p>; only '
      + 'dates the client filed' }),
  block('dial-select', { adapter: ['craft/choose.ts', 'dialSelect'],
    what: 'A round dial of names that turns the chosen one to the top mark '
      + 'while its words appear beside it.',
    use: 'three to eight choices of equal weight, where the act of choosing '
      + 'suits the brand (blends, programmes, spaces).',
    not: 'names are longer than two words, or visitors must see all the '
      + 'descriptions together.',
    still: 'The dial is set without turning.',
    rtl: 'The words sit on the other side.',
    fallback: 'The list with every description.',
    hint: 'one <ul> of three to eight <li>, each a short <h3> and a <p>; '
      + 'data-label="(name of the choice)"' }),
  block('tilt-tabs', { adapter: ['craft/choose.ts', 'tiltTabs'],
    what: 'A rounded tab bar whose lit capsule slides to the choice while '
      + 'the panel swings in from that side.',
    use: 'two to five views of one subject (for homes, for offices) that '
      + 'should share one space.',
    not: 'search engines must rank each view alone (give each a page), or '
      + 'there are many views.',
    still: 'The panel changes at once.',
    rtl: 'Tabs start on the right and the swing mirrors.',
    fallback: 'Every panel, one after another.',
    hint: 'two to five children each with data-tab="(short name)" holding '
      + '<h3>, words and an optional <img>' }),
  block('loupe-glass', { adapter: ['craft/look.ts', 'loupeGlass'],
    props: { zoom: num(2.4, 1.5, 4, 'how much the glass magnifies') },
    what: 'A round glass over a picture that magnifies what is under it, '
      + 'moved by pointer, touch or arrow keys.',
    use: 'detail sells: stitching, stone setting, grain, plating. The '
      + 'picture is at least twice the size it is shown at.',
    not: 'the picture is small or soft, or nothing in it rewards a close '
      + 'look.',
    still: 'The glass moves only as the visitor moves it.',
    rtl: 'No text; the picture is direction free.',
    fallback: 'The picture.', needs: ['picture'],
    hint: 'the mount holds one <img src alt width height> of the order' }),
  block('hotspot-picture', { adapter: ['craft/look.ts', 'hotspotPicture'],
    bytes: 2600,
    what: 'Numbered points floating above a picture, which leans a little '
      + 'with the pointer; a point opens its note below.',
    use: 'one picture of a room, product or dish holds several things worth '
      + 'naming.',
    not: 'the points cannot be placed truthfully, or the picture is busy.',
    still: 'The picture stays flat; notes change at once.',
    rtl: 'Positions are on the picture and do not mirror; notes read right.',
    fallback: 'The picture and the numbered notes.', needs: ['picture'],
    hint: '<figure> with one <img>, then <ol> of two to eight <li data-x '
      + 'data-y> (percent from the left and top), each <h3> and <p>' }),
];
