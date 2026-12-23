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
  block('hero', 'heroSection', 'The opening of a page: headline, line, '
    + 'actions, and a picture of the order beside them when there is one.',
  900, 'It adds no motion.', 'The words start on the right.',
  'The headline, words and links in order.'),
  block('price-table', 'priceTable', 'The client\'s own prices as plans '
    + 'side by side; refused unless each price is on file.', 900,
  'It adds no motion.', 'Plans start on the right.',
  'The plans as a list.', ['client-prices']),
  block('testimonials', 'testimonialCards', 'The client\'s own quotes as '
    + 'cards; refused unless each is on file word for word.', 900,
  'It adds no motion.', 'Cards start on the right.',
  'The quotes and names in order.', ['client-testimonials']),
  block('process-steps', 'processSteps', 'How the work runs: numbered '
    + 'steps, side by side when wide.', 900, 'It adds no motion.',
  'Step one is on the right.', 'A numbered list.'),
  block('faq', 'faqList', 'Questions that open to their answers.', 900,
  'It adds no motion.', 'The marker sits at the far end of each line.',
  'The questions open and close without script.'),
  block('site-footer', 'siteFooter', 'The foot of the page: a note, links '
    + 'and the legal line in columns.', 800, 'It adds no motion.',
  'Columns start on the right.', 'The same content stacked.'),
  block('contact-location', 'contactLocation', 'The address beside call, '
    + 'mail and map links.', 900, 'It adds no motion.',
  'The address starts on the right.', 'The address and links as written.'),
  block('compare-table', 'compareTable', 'A comparison table that keeps '
    + 'its first column in view when it scrolls sideways on a phone.', 900,
  'It adds no motion.', 'The first column is on the right.',
  'The table as written.'),
];
