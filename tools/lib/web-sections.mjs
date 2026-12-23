// The section blocks a business site needs (round 2, unit site-a): each
// works over the client's own markup, so every word and picture is the
// order's and the page is whole without script. The adapters are in
// web-runtime/section/; the checks in web-runtime/section/checks.mjs.
const none = { type: 'object', properties: {},
  additionalProperties: false };
const RTL = (how) => ({ supported: true, how });
const block = (id, mount, what, gzipBytes, reducedMotion, how, fallback,
  needs = ['none']) => ({ id, package: 'tools/web-runtime',
  family: 'section', kind: 'mount', mount, what, props: none,
  budget: { gzipBytes }, reducedMotion, rtl: RTL(how), fallback, needs });

export const SECTION_BLOCKS = [
  block('bento-grid', 'bentoGrid', 'A feature grid of unequal cards: the '
    + 'first is large, the last row is always full; one column on a '
    + 'phone, two on a tablet, four on a desktop.', 1400,
  'Cards do not lift and no light follows the pointer.',
  'The grid starts on the right.', 'The cards stacked, in order.'),
  block('compare-slider', 'compareSlider', 'Before and after: two pictures '
    + 'of the order under one handle, moved by pointer, touch or keys.',
  1200, 'Nothing moves by itself; the handle is the visitor\'s.',
  'Before sits on the right and the handle mirrors.',
  'Both pictures, one above the other, with their descriptions.',
  ['picture']),
  block('stat-count', 'statCount', 'Numbers count up once when seen and '
    + 'end exactly as written, in Latin or Arabic digits.', 1000,
  'The numbers are shown as written, at once.',
  'Digits and signs keep their own order.', 'The numbers as written.'),
  block('open-hours', 'openHours', 'Says whether the business is open now, '
    + 'by the clock in Dubai, and marks today in the client\'s own table '
    + 'of hours.', 900, 'It adds no motion.',
  'The words are the page\'s own.', 'The table of hours as written.'),
  block('contact-bar', 'contactBar', 'The call, WhatsApp and directions '
    + 'links in a bar at the foot of a phone; in place on wider screens.',
  900, 'It adds no motion.', 'Logical spacing; the links keep the page\'s '
    + 'order.', 'The links where they are written.'),
  block('card-rail', 'cardRail', 'Cards in a row that swipes and snaps, '
    + 'with previous and next buttons named in the page\'s language.', 1400,
  'The arrows jump to the next card without sliding.',
  'The row starts on the right and the arrows swap sides.',
  'The cards stacked, in order.'),
  block('hero', 'heroSection',
    'The opening of a page: the headline, one line of support, the '
    + 'actions, and a picture of the order beside them when there is one. '
    + 'Use it once, at the very top of the page, to say what the business '
    + 'does and what to do next.',
    900,
    'It adds no motion.',
    'The words start on the right and the picture moves to the left.',
    'The headline, the words, the links and the picture, in order.'),
  block('price-table', 'priceTable',
    'The client\'s own prices as plans side by side. Use it only when the '
    + 'client gave the prices to be shown; with none on file it is refused, '
    + 'so leave it off the page.',
    900,
    'It adds no motion.',
    'The first plan is on the right.',
    'The plans as a list, each with its name and price.',
    ['client-prices']),
  block('testimonials', 'testimonialCards',
    'What the client\'s own customers said, as cards with their names. '
    + 'Use it only when the client filed testimonials and the person '
    + 'agreed; with none on file it is refused, so leave it off the page.',
    900,
    'It adds no motion.',
    'The first card is on the right.',
    'The quotes and names in order.',
    ['client-testimonials']),
  block('process-steps', 'processSteps',
    'How the work runs, as numbered steps, side by side when wide. Use it '
    + 'when the buyer needs to know what happens after they get in touch.',
    900,
    'It adds no motion.',
    'Step one is on the right.',
    'A numbered list.'),
  block('faq', 'faqList',
    'Questions that open to their answers. Use it for what buyers ask '
    + 'before they decide: price basis, time, place, what to bring.',
    900,
    'It adds no motion.',
    'The questions read from the right and the marker sits at the left '
    + 'end of each line.',
    'The questions open and close without script.'),
  block('site-footer', 'siteFooter',
    'The foot of the page: a note about the business, its links and the '
    + 'legal line, in columns when wide. Use it once, last on the page.',
    800,
    'It adds no motion.',
    'The first column is on the right.',
    'The same content stacked.'),
  block('contact-location', 'contactLocation',
    'Where the business is, beside the ways to reach it. Use it when '
    + 'visitors come to a shop, clinic or office, or need the address to '
    + 'trust it.',
    900,
    'It adds no motion.',
    'The address is on the right and the links on the left.',
    'The address and links as written.'),
  block('compare-table', 'compareTable',
    'Options set against each other row by row; the first column stays in '
    + 'view when a phone scrolls the table sideways. Use it when the buyer '
    + 'chooses between two or more packages or ways of doing something.',
    900,
    'It adds no motion.',
    'The first column is on the right and the table scrolls from there.',
    'The table as written.'),
];
