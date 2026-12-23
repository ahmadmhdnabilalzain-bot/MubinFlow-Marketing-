// Craft blocks, first group: finding the way, more on request, pictures
// and sorting. Adapters in web-runtime/craft/.
import { block, num } from './web-craft-kit.mjs';

export const CRAFT_A = [
  block('drawer-menu', { adapter: ['craft/nav.ts', 'drawerMenu'],
    what: 'A menu button that swings a side drawer in, its links turning '
      + 'into place one after another, like pages of a folder.',
    use: 'a site has four to ten pages and the header must stay calm on '
      + 'every screen.',
    not: 'there are three links or fewer (show them), or a header already '
      + 'has its own menu.',
    still: 'The drawer and links appear at once.',
    rtl: 'The drawer enters from the left and links turn from the right.',
    fallback: 'The links as written.',
    hint: 'the mount is a <nav> holding two to twelve <a> links as direct '
      + 'children' }),
  block('command-find', { adapter: ['craft/nav.ts', 'commandFind'],
    what: 'A find box over the page\'s own links: opens with a button or '
      + 'Ctrl+K, filters as the visitor types, moved by arrow keys.',
    use: 'there are many services, treatments, areas or help pages that a '
      + 'visitor looks up by name.',
    not: 'there are fewer than eight links, or the visitors are unlikely '
      + 'to know what a thing is called.',
    still: 'The box opens at once.',
    rtl: 'Field and results read from the right.',
    fallback: 'The list of links.',
    hint: 'put data-label="(what to find, page language)" and data-empty='
      + '"(nothing found words)" on the mount; it holds one <ul> of <li><a>' }),
  block('shrink-header', { adapter: ['craft/nav.ts', 'shrinkHeader'],
    what: 'A generous header that draws itself into a slim frosted capsule '
      + 'as the page moves, with a hairline showing how far the reader is.',
    use: 'long pages where the brand should open large and then give the '
      + 'room back to the content.',
    not: 'the page is one screen long, or a different fixed header exists.',
    still: 'The two sizes change at once, with no easing.',
    rtl: 'Brand on the right; the reading line grows from the right.',
    fallback: 'The header at its full size.',
    hint: 'the mount is a <header>: first child the brand name or logo, '
      + 'then a <nav> of <a>; place it once, first in the body' }),
  block('bottom-sheet', { adapter: ['craft/reveal.ts', 'bottomSheet'],
    what: 'Details that rise from the foot of the screen on a sheet with a '
      + 'grip to pull it down again.',
    use: 'a short summary reads alone and the long part (terms of a visit, '
      + 'what to bring, ingredients) is wanted by some readers only.',
    not: 'the details are what the page is for, or are needed to decide.',
    still: 'The sheet appears at once.',
    rtl: 'Text and close button follow the page.',
    fallback: 'Summary and details, one after the other.',
    hint: 'the mount holds the summary, then one <div data-sheet> with the '
      + 'details; data-label="(button words)" on the mount' }),
  block('peek-card', { adapter: ['craft/reveal.ts', 'peekCard'],
    what: 'A large typeset list where pointing at a name brings its '
      + 'picture alongside, leaning with the movement of the pointer.',
    use: 'four to ten services, projects or dishes each with a good picture '
      + 'and a page of its own.',
    not: 'the pictures are weak or missing, or visitors mostly use phones '
      + 'and the pictures carry the choice (use a gallery).',
    still: 'The picture appears upright, with no lean.',
    rtl: 'The list reads from the right.',
    fallback: 'The list with its small pictures.',
    needs: ['picture'],
    hint: 'the mount holds one <ul> of <li><a href><span>name</span>'
      + '<img src alt width height></a>' }),
  block('card-expand', { adapter: ['craft/reveal.ts', 'cardExpand'],
    what: 'Uneven cards, one of them large; pressing one grows it out of '
      + 'its place into a full reading view.',
    use: 'a few offerings need a short line now and several paragraphs on '
      + 'request, without leaving the page.',
    not: 'each item has its own page already, or the long text is short '
      + 'enough to show.',
    still: 'The reading view appears at once.',
    rtl: 'The large card starts on the right.',
    fallback: 'Every card with all its words.',
    hint: 'two or more <article> children, each <h3>, a short <p>, then '
      + '<div data-more> with the full words; data-label="(button words)"' }),
  block('finish-picker', { adapter: ['craft/pictures.ts', 'finishPicker'],
    what: 'Round swatches lit like beads under one large picture; choosing '
      + 'one turns the card over in depth to that finish.',
    use: 'one product or surface comes in two to eight colours or materials '
      + 'and each was photographed.',
    not: 'the finishes are not photographed: never tint one picture to stand '
      + 'for another.',
    still: 'The picture changes at once.',
    rtl: 'Swatches start on the right and the card turns the other way.',
    fallback: 'Every finish with its name, in order.', needs: ['picture'],
    hint: 'two to eight <figure data-swatch="#rrggbb">, each <img src alt '
      + 'width height> and <figcaption> (the finish name); data-label="('
      + 'Choose a finish)"' }),
  block('coverflow-stage', { adapter: ['craft/pictures.ts', 'coverflowStage'],
    props: { tilt: num(48, 0, 70, 'how far side pictures turn, degrees') },
    bytes: 2800,
    what: 'Pictures standing on a lit floor along an arc in depth: the '
      + 'middle one faces the visitor, the others turn and recede.',
    use: 'a short series of equal standing (rooms, models, collections) '
      + 'where one at a time deserves the light.',
    not: 'the pictures must be compared side by side, or are wide groups '
      + 'that lose their meaning when cropped tall.',
    still: 'Pictures change place at once.',
    rtl: 'The arc and arrows run from the right.',
    fallback: 'The pictures in order.',
    needs: ['picture'],
    hint: 'three to twelve <figure> children, each <img src alt width '
      + 'height> and <figcaption>; data-label="(name of the set)"' }),
  block('swipe-deck', { adapter: ['craft/cards.ts', 'swipeDeck'],
    what: 'Cards stacked in depth; the top one is thrown aside by swipe, '
      + 'keys or buttons and slides to the back of the stack.',
    use: 'a handful of equal items (care tips, packages of work, rooms) '
      + 'are read one at a time, on phones above all.',
    not: 'the visitor needs to see all of them at once or find one again '
      + 'quickly.',
    still: 'The next card is shown at once.',
    rtl: 'Cards fly the mirrored way; arrows swap.',
    fallback: 'The cards one after another.',
    hint: 'three to eight <article> children; data-label="(name of the '
      + 'set)"' }),
  block('filter-shuffle', { adapter: ['craft/cards.ts', 'filterShuffle'],
    what: 'Chips that sort a collection: what stays glides to its new '
      + 'place, what arrives tips up into view.',
    use: 'eight or more items fall into two to five plain groups (work by '
      + 'trade, menu by course).',
    not: 'there are few items, or an item belongs to several groups.',
    still: 'Items change place at once.',
    rtl: 'Chips and grid start on the right.',
    fallback: 'All items, unsorted.',
    hint: 'six or more children each with data-kind="(group name, page '
      + 'language)"; data-all="(word for all)" on the mount' }),
];
