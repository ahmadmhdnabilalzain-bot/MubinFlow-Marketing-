// Craft blocks, third group: figures with body, getting in touch, one
// thing at a time, time and order. Adapters in web-runtime/craft/.
import { block } from './web-craft-kit.mjs';

export const CRAFT_C = [
  block('column-towers', { adapter: ['craft/data.ts', 'columnTowers'],
    what: 'A two-column table stood up as solid columns that rise when '
      + 'seen; pointing at a row leaves its column alone in the light.',
    use: 'three to eight true figures of one unit, filed by the client '
      + '(seats per room, days per stage).',
    not: 'there are no filed figures (never make any up), units differ, or '
      + 'one value dwarfs the rest.',
    still: 'The columns stand at full height at once.',
    rtl: 'The first column stands on the right.',
    fallback: 'The table as written.',
    hint: 'one <table> with <caption>, <thead> and <tbody> of three to eight '
      + 'rows, label then number; only figures the client gave' }),
  block('ring-share', { adapter: ['craft/data.ts', 'ringShare'], bytes: 2800,
    what: 'A thick ring lying at an angle whose arcs draw round in shades of '
      + 'the ink; pointing at a name swells its arc.',
    use: 'parts of one whole the client filed (what a day holds, what a '
      + 'blend is made of).',
    not: 'the parts do not add to a whole, or no true shares were filed.',
    still: 'The ring is drawn at once.',
    rtl: 'The list sits on the other side.',
    fallback: 'The list with its figures.',
    hint: 'one <ul> of two to seven <li data-value="(number)"> whose words '
      + 'state the name and the figure' }),
  block('copy-card', { adapter: ['craft/reach.ts', 'copyCard'],
    what: 'A contact card that leans with the pointer, each line with a '
      + 'button that copies it and draws a tick.',
    use: 'visitors will note down an address, licence line, email or number '
      + 'to use elsewhere.',
    not: 'the only action wanted is a call or a map (use contact-bar).',
    still: 'The card stays flat; the tick appears at once.',
    rtl: 'Buttons sit at the left end of each line.',
    fallback: 'The lines as written.',
    hint: 'data-label="(Copy)" data-done="(Copied)" on the mount; one <dl> '
      + 'of <div><dt>what</dt><dd>the line as filed</dd></div>' }),
  block('visit-planner', { adapter: ['craft/reach.ts', 'visitPlanner'],
    what: 'Day and time chips beside a calendar leaf that turns to the '
      + 'choice and writes it into a WhatsApp message.',
    use: 'the client takes visit requests on WhatsApp and has filed the '
      + 'days and times they accept.',
    not: 'there is a real booking system, or no WhatsApp number was filed. '
      + 'The page never says a time is held.',
    still: 'The leaf changes without turning.',
    rtl: 'The leaf sits on the right and chips start there.',
    fallback: 'The days, times and the plain WhatsApp link.',
    hint: '<ul> of days, <ul> of times (words as filed), then <a href="https:'
      + '//wa.me/(filed number)" data-message="(sentence with {day} and '
      + '{time})">send words</a>' }),
  block('enquiry-tray', { adapter: ['craft/reach.ts', 'enquiryTray'],
    what: 'Services with an add button each; chosen ones fly into a frosted '
      + 'tray that writes them all into one WhatsApp message.',
    use: 'visitors often ask about several services or items at once and '
      + 'the client answers on WhatsApp.',
    not: 'it is a shop with a basket and payment, or no number was filed.',
    still: 'Names appear in the tray at once.',
    rtl: 'Chips gather from the right.',
    fallback: 'The list and the plain WhatsApp link.',
    hint: 'data-add="(Add)" data-added="(Added)" on the mount; a <ul> of '
      + 'service names, then <a href="https://wa.me/(filed number)" '
      + 'data-message="(sentence with {list})">send words</a>' }),
  block('step-wizard', { adapter: ['craft/flow.ts', 'stepWizard'],
    what: 'The order\'s own form shown one group at a time, each step '
      + 'arriving out of depth, with a progress line and field checks.',
    use: 'an enquiry needs more than five fields and they fall into two to '
      + 'four groups.',
    not: 'the form has a few fields only: show them all.',
    still: 'Steps change at once.',
    rtl: 'Steps arrive from the other side.',
    fallback: 'The whole form, every field, which still sends.',
    hint: 'the mount holds one <form> (with its own action) of two to four '
      + '<fieldset> each with <legend> and <label>s, then one submit button' }),
  block('chat-answers', { adapter: ['craft/flow.ts', 'chatAnswers'],
    what: 'Common questions offered as buttons and answered in a message '
      + 'thread, with a brief typing sign before each answer.',
    use: 'three to eight short questions, for a brand that speaks warmly. '
      + 'The answers are written ones: the page must not pose as a person.',
    not: 'answers are long, or search engines must read them in view (use '
      + 'faq).',
    still: 'Answers appear at once.',
    rtl: 'Questions sit left, answers right.',
    fallback: 'The questions and answers as a list.',
    hint: 'one <dl> of three to eight <dt>question</dt><dd>answer</dd>' }),
  block('countdown-tiles', { adapter: ['craft/time.ts', 'countdownTiles'],
    what: 'Large flip tiles counting to one date and time, then saying it '
      + 'has passed; the shared pause control holds them.',
    use: 'a real event, opening or last order date the client filed.',
    not: 'the date is invented or rolls over to push a sale.',
    still: 'Days, hours and minutes only, without flipping.',
    rtl: 'Days start on the right.',
    fallback: 'The date in words.',
    hint: 'data-ended="(words once passed)" on the mount; one <time '
      + 'datetime="YYYY-MM-DDTHH:MM:00+04:00">the date in words</time>' }),
  block('wheel-picker', { adapter: ['craft/time.ts', 'wheelPicker'],
    what: 'A drum of names rolled by touch, wheel or arrow keys, the middle '
      + 'one square to the visitor with its words beside.',
    use: 'six to twenty choices with short names, above all on phones '
      + '(areas served, sizes, cuts).',
    not: 'there are fewer than five, or names are longer than three words.',
    still: 'The drum stays flat and jumps.',
    rtl: 'The words sit on the other side.',
    fallback: 'The list with every description.',
    hint: 'data-label="(name of the choice)"; one <ul> of five to twenty '
      + '<li>, each <h3> and <p>' }),
  block('scroll-deck', { adapter: ['craft/time.ts', 'scrollDeck'],
    what: 'Full-width cards that stick and pile up as the page moves, the '
      + 'ones beneath sinking back into shade.',
    use: 'three to six chapters of one story or offer, each with a big '
      + 'title, told in order.',
    not: 'a card holds more than fits one screen, or readers must jump '
      + 'between them.',
    still: 'The cards stack without sinking or tilting.',
    rtl: 'Words and pictures swap sides.',
    fallback: 'The cards one after another.',
    hint: 'three to six <article> children, each <h3>, <p> and an optional '
      + '<img>' }),
];
