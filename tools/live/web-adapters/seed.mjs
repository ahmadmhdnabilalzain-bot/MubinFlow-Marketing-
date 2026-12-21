// The stand-in order of the R2B live proof: the R2 order, with a
// concept whose treatment names markup and bake blocks. The model is
// told the block list and what each block reads from its fallback.
import { CONCEPT } from '../web-assemble/seed.mjs';

export const MARKUP_CONCEPT = { ...CONCEPT,
  layout: ['header with the wordmark Marsa Roasters', 'hero', 'the roast',
    'cupping', 'questions'],
  heroTreatment: 'The hero headline is the block text-preset: place it '
    + 'with the text "Roasted every Thursday" and the preset rise-in; '
    + 'the same words are its fallback. In the roast section place '
    + 'stylise-picture with the effect guilloche on the order\'s one '
    + 'picture (the <img> with its alt is its fallback). In the cupping '
    + 'section place ui-micro-stepper for the seats (label Cupping '
    + 'seats, 1 to 8, 2 chosen) and ui-micro-selector for the roast '
    + '(Light, Medium, Dark). The questions section is ui-micro-accordion '
    + 'with three questions in the roastery\'s own words: the roast day, '
    + 'delivery to Abu Dhabi, pausing the subscription. Every block holds '
    + 'its real words as its fallback markup, exactly as its list line '
    + 'says; no word of any block is made up outside the brief. The '
    + 'head carries the share picture: an og:image meta and an '
    + 'apple-touch-icon link, '
    + 'both naming the order\'s one picture file. The meta description '
    + 'is at most 150 characters.' };
