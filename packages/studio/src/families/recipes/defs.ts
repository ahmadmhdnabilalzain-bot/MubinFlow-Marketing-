// The studio pieces of the recipe library, one per job. Each fixes the
// numbers of one recipe (frames at 30 fps) on top of an existing
// component; the recipe files in skills/motion-design say why.
import { p } from '../../props';
import { endCard } from '../../components/endcard';
import { counter } from '../../components/counter';
import { factList } from '../../components/factlist';
import { highlight } from '../../components/highlight';
import { lowerThird } from '../../components/lowerthird';
import { pair } from '../../components/pair';
import { badge } from '../graphics/badge';
import { counter as gfxCounter } from '../graphics/counter';
import { lineRise } from '../type-in-motion/line-rise';
import { wordCascade } from '../type-in-motion/word-cascade';
import { recipe } from './make';

const EN = (text: string) => ({ text, lang: 'en' });
const Y = p.num('y', 'Vertical centre in the safe zone, 0 to 1.',
  { def: 0.45, min: 0, max: 1 });

export const hookRise = recipe({
  id: 'recipe-hook-rise', base: lineRise,
  purpose: 'Recipe H1: the hook in two short lines that rise in turn, '
    + '12 frames each, 3 apart, on the expo-out curve; at rest by '
    + 'frame 18.',
  notFor: 'A hook that needs a product on screen first; body copy; '
    + 'three or more lines.',
  example: { from: 0, to: 74, props: { text: EN('Roasted slowly.\n'
    + 'Served fresh.') } },
  props: [p.text('text', 'Two short lines; \\n breaks a line.'), Y],
  map: (g) => ({ text: g.text, y: g.y, size: 150, stagger: 3,
    duration: 12, curve: 'expo', exitFrames: 6 }),
});

export const hookCascade = recipe({
  id: 'recipe-hook-cascade', base: wordCascade,
  purpose: 'Recipe H2: one question or promise whose words land from '
    + 'the reading start, 3 frames apart, 10 frames each; at rest by '
    + 'frame 40.',
  notFor: 'A line longer than eight words; two lines of equal weight.',
  example: { from: 0, to: 74, props: { text: EN('Fresh bread, every '
    + 'single morning') } },
  props: [p.text('text', 'The line; it wraps inside the safe width.'),
    Y],
  map: (g) => ({ text: g.text, y: g.y, size: 120, each: 3,
    duration: 10, from: 'first', curve: 'decelerate', exitFrames: 6 }),
});

export const priceCount = recipe({
  id: 'recipe-price-count', base: counter,
  purpose: 'Recipe P3: a price that counts up to its true figure in '
    + '30 frames with the currency before it; static for the rest.',
  notFor: 'A price that is not true at the end value; a discount '
    + '(use recipe-offer-badge); a figure with decimals.',
  example: { from: 0, to: 89, props: { to: 450, currency: EN('AED') } },
  props: [p.num('to', 'The price, whole dirhams.',
    { min: 1, max: 1e7 }),
  p.text('currency', 'The currency mark, in the line language.'),
  p.oneOf('digits', 'Western for prices unless the brief says '
    + 'otherwise.', ['western', 'eastern'], 'western'), Y],
  map: (g) => ({ from: 0, to: g.to, prefix: g.currency, size: 230,
    delay: 6, duration: 30, ease: 'expoOut', digits: g.digits,
    y: g.y, exitFrames: 6 }),
});

export const offerBadge = recipe({
  id: 'recipe-offer-badge', base: badge,
  purpose: 'Recipe O1: an offer in a circle that pops in 9 frames and '
    + 'then stays still, three per cent overshoot.',
  notFor: 'A badge without a real, dated offer behind it; two badges '
    + 'in one frame.',
  example: { from: 0, to: 74, props: { figure: EN('30%'),
    caption: EN('OFF') } },
  props: [p.text('figure', 'The figure: a percentage or a price.'),
    p.text('caption', 'One small word under it.', { optional: true }),
    p.num('y', 'Centre down the safe zone, 0 to 1.',
      { def: 0.4, min: 0, max: 1 })],
  map: (g) => ({ shape: 'circle', figure: g.figure, caption: g.caption,
    y: g.y, size: 360, rotation: -6, popFrames: 9, overshoot: 0.03,
    exitFrames: 6 }),
});

export const listReveal = recipe({
  id: 'recipe-list-reveal', base: factList,
  purpose: 'Recipe L1: up to four facts, each 14 frames, 8 apart, '
    + 'from the reading start with a short rule as the marker.',
  notFor: 'More than four facts; sentences; figures that need a '
    + 'chart.',
  example: { from: 0, to: 89, props: { items: [EN('5 bedrooms'),
    EN('Private pool'), EN('Ready to move in')] } },
  props: [p.texts('items', 'The facts, one language each (1 to 4).',
    { max: 4 }),
    Y],
  map: (g) => ({ items: g.items, y: g.y, size: 88, stagger: 8,
    duration: 14, marker: 'rule', align: 'start', exitFrames: 6 }),
});

export const proofFigure = recipe({
  id: 'recipe-proof-figure', base: gfxCounter,
  purpose: 'Recipe R1: one true figure rolled in 36 frames on a panel '
    + 'with its label; the label is what is counted.',
  notFor: 'A figure without a source held by the client; two figures '
    + 'at once.',
  example: { from: 0, to: 89, props: { to: 12480,
    label: EN('guests hosted this year') } },
  props: [p.num('to', 'The figure, whole number.',
    { min: 1, max: 1e9 }), p.text('label', 'What the figure counts.'),
  p.oneOf('digits', 'Western or Eastern Arabic-Indic.',
    ['western', 'eastern'], 'western'), Y],
  map: (g) => ({ from: 0, to: g.to, label: g.label, digits: g.digits,
    y: g.y, delay: 6, duration: 36, ease: 'expoOut' }),
});

export const keyWord = recipe({
  id: 'recipe-key-word', base: highlight,
  purpose: 'Recipe H4: one word in a line is underlined 14 frames '
    + 'after the line is at rest, from the reading start.',
  notFor: 'More than one marked word; a line that has not been read '
    + 'yet; a colour that fails contrast.',
  example: { from: 0, to: 89, props: { text: EN('Ready in 24 hours'),
    word: 2 } },
  props: [p.text('text', 'One line.'), p.int('word', 'Which word, '
    + 'from 0 in reading order.', { min: 0, max: 40 }), Y],
  map: (g) => ({ text: g.text, word: g.word, y: g.y, style: 'underline',
    size: 120, delay: 12, duration: 14, exitFrames: 6 }),
});

export const closeCard = recipe({
  id: 'recipe-close-card', base: endCard,
  purpose: 'Recipe E1: the last card, mark then action then address '
    + 'then terms, laid out by the end-card rule; at rest in 24 frames '
    + 'and held.',
  notFor: 'A card with two actions; a card before the offer was said.',
  example: { from: 0, to: 119, props: { mark: [EN('Oakfield')],
    action: [EN('Book your visit')], address: EN('oakfield.example'),
    terms: [EN('Terms apply.')] } },
  props: [p.texts('mark', 'The wordmark; one entry or two.',
    { max: 2 }),
    p.texts('action', 'The action; one entry or two.',
    { max: 2 }),
    p.text('address', 'The address or number to act on.'),
    p.texts('terms', 'The terms line; one entry or two.',
    { max: 2 })],
  map: (g) => ({ mark: g.mark, action: g.action, address: g.address,
    terms: g.terms }),
});

export const nameStrap = recipe({
  id: 'recipe-name-strap', base: lowerThird,
  purpose: 'Recipe P5: a name and role plate that wipes in 14 frames '
    + 'and out 10, mirrored for Arabic.',
  notFor: 'A caption; a strap on a shot under three seconds.',
  example: { from: 0, to: 89, props: { name: EN('Sara Haddad'),
    role: EN('Head roaster') } },
  props: [p.text('name', 'The name.'), p.text('role', 'The role.')],
  map: (g) => ({ name: g.name, role: g.role, y: 0.85, size: 72,
    inFrames: 14, outFrames: 10 }),
});

export const bilingualLine = recipe({
  id: 'recipe-bilingual-line', base: pair,
  purpose: 'Recipe A1: the same line in English and Arabic, the '
    + 'leader first and the second 6 frames later, one size.',
  notFor: 'More than seven words a language; a line where the two '
    + 'languages say different things.',
  example: { from: 0, to: 89, props: { en: 'Open every day',
    ar: 'مفتوح كل يوم', leader: 'ar' } },
  props: [p.str('en', 'The English line.'),
    p.str('ar', 'The Arabic line.'),
    p.oneOf('leader', 'Which language enters first.', ['en', 'ar'],
      'ar'), Y],
  map: (g) => ({ en: g.en, ar: g.ar, leader: g.leader, y: g.y,
    size: 130, lag: 6, exitFrames: 6 }),
});

export const RECIPES = [hookRise, hookCascade, priceCount, offerBadge,
  listReveal, proofFigure, keyWord, closeCard, nameStrap, bilingualLine];
