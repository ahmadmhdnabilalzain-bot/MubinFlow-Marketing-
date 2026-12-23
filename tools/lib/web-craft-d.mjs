// Craft blocks, fourth group: paper that moves, places and objects.
// Adapters in web-runtime/craft/.
import { block } from './web-craft-kit.mjs';

export const CRAFT_D = [
  block('fold-panels', { adapter: ['craft/paper.ts', 'foldPanels'],
    what: 'Three panels folded like a printed leaflet that open out on their '
      + 'hinges when reached.',
    use: 'exactly three parts read as one piece: before, during and after a '
      + 'visit; or a short brochure.',
    not: 'there are not three parts, or a part is much longer than the rest.',
    still: 'The leaflet lies open.',
    rtl: 'The panels read and fold from the right.',
    fallback: 'The three parts one after another.',
    hint: 'exactly three <section> children, each <h3> and words, <img> '
      + 'optional; data-label="(words of the open and close button)"' }),
  block('page-book', { adapter: ['craft/paper.ts', 'pageBook'], bytes: 2600,
    what: 'Pages that turn over on a spine, one leaf at a time, by arrows, '
      + 'keys or swipe.',
    use: 'a lookbook, a story or a menu of courses that is pleasant to leaf '
      + 'through.',
    not: 'readers need to scan or compare, or a page holds long text.',
    still: 'The next page is shown at once.',
    rtl: 'The book opens from the right, as an Arabic book does.',
    fallback: 'Every page in order.',
    hint: 'three to ten <article> children, each a short <h3> and <p>, '
      + '<img> optional; data-label="(name of the book)"' }),
  block('depth-window', { adapter: ['craft/place.ts', 'depthWindow'],
    what: 'A tall arched opening with a picture moving behind it at its own '
      + 'depth, and the words standing in front.',
    use: 'one strong upright picture of a place should feel like a view into '
      + 'it.',
    not: 'the picture is wide with its subject at the edges, or small.',
    still: 'The view and words stand still.',
    rtl: 'The arch is on the right and the words lap over from the left.',
    fallback: 'The picture and its caption.', needs: ['picture'],
    hint: 'one <figure> with an <img> and a <figcaption> of <h3> and <p>' }),
  block('floor-index', { adapter: ['craft/place.ts', 'floorIndex'],
    bytes: 2600,
    what: 'A cut through a building: floors to choose and a lift car that '
      + 'rides the shaft to the chosen one.',
    use: 'the business spreads over three or more floors (clinic, showroom, '
      + 'office tower) and the floors were filed.',
    not: 'it is on one floor, or the floors are not known.',
    still: 'The car is at the floor at once.',
    rtl: 'The shaft stands on the right.',
    fallback: 'The list of floors with what is on each.',
    hint: 'one <ol> from the top floor down, three to twelve <li data-floor='
      + '"(short floor label)">, each <h3> and <p>' }),
  block('spin-viewer', { adapter: ['craft/place.ts', 'spinViewer'],
    what: 'A product turned left and right by dragging, or with the slider '
      + 'and keys, through its own photographs on a lit floor.',
    use: 'the client filed eight or more photographs taken round one object '
      + 'at even steps.',
    not: 'the pictures are of different things or angles are uneven; never '
      + 'fill gaps with made pictures.',
    still: 'Frames change only as the visitor turns.',
    rtl: 'Dragging mirrors.',
    fallback: 'The photographs in order.', needs: ['picture'],
    hint: 'eight to thirty-six <img src alt width height> in turning order, '
      + 'same size; data-label="(Turn the object)"' }),
];
