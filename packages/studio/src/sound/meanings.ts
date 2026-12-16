// The meanings a film can ask for, with the labels of each: when to
// use it, when not, and how it sits in the mix. The pack decides how
// it sounds; the labels belong to the meaning.
import type { Meaning } from './designs';

export interface Meant {
  useFor: string;
  avoidFor: string;
  /** Moment lengths on screen it suits, seconds, shortest and longest.
   * The sound's own length, in every pack, is inside this band. */
  fitsSeconds: [number, number];
  /** How far under the voice-over it sits with a neutral pack, dB. */
  underVoiceDb: number;
}

export const MEANT: Record<Meaning, Meant> = {
  tap: { useFor: 'A finger or cursor presses a button on screen.',
    avoidFor: 'Anything that is not a visible press.',
    fitsSeconds: [0.1, 0.6], underVoiceDb: 20 },
  toggle: { useFor: 'A switch or checkbox flips; the second note is the '
    + 'new state.',
  avoidFor: 'A plain button press; use tap.',
  fitsSeconds: [0.15, 0.6], underVoiceDb: 20 },
  select: { useFor: 'A list item, card or tab becomes the chosen one.',
    avoidFor: 'A confirmed outcome; use success.',
    fitsSeconds: [0.15, 0.6], underVoiceDb: 19 },
  hover: { useFor: 'A pointer rests on an element that will react.',
    avoidFor: 'Touch screens; nothing hovers there.',
    fitsSeconds: [0.08, 0.4], underVoiceDb: 26 },
  swipe: { useFor: 'A finger flicks a card, carousel or page sideways.',
    avoidFor: 'A scene cut or a large move; use whoosh.',
    fitsSeconds: [0.25, 1.2], underVoiceDb: 18 },
  whoosh: { useFor: 'A join between scenes or a large object crossing '
    + 'the frame; it peaks at the middle of the move.',
  avoidFor: 'Every cut; one accent per 3 s at most.',
  fitsSeconds: [0.6, 2.4], underVoiceDb: 18 },
  reveal: { useFor: 'A build-up that ends on the product, price or '
    + 'logo; it ends on the reveal frame.',
  avoidFor: 'A reveal that has no build; use pop.',
  fitsSeconds: [1.2, 3], underVoiceDb: 16 },
  success: { useFor: 'A task is done: payment, booking, upload.',
    avoidFor: 'A neutral change; use select.',
    fitsSeconds: [0.5, 2], underVoiceDb: 14 },
  error: { useFor: 'A step failed and the viewer should see it.',
    avoidFor: 'A warning that can still be fixed; use alert.',
    fitsSeconds: [0.4, 1.6], underVoiceDb: 14 },
  alert: { useFor: 'A warning or deadline that needs attention.',
    avoidFor: 'Marketing claims; it reads as a fault.',
    fitsSeconds: [0.5, 1.8], underVoiceDb: 12 },
  notify: { useFor: 'A message or reminder arrives on a phone.',
    avoidFor: 'A message the viewer is not meant to notice.',
    fitsSeconds: [0.4, 1.6], underVoiceDb: 16 },
  pop: { useFor: 'An element appears, scales in or lands on screen.',
    avoidFor: 'Text that types in; use type.',
    fitsSeconds: [0.15, 0.8], underVoiceDb: 18 },
  dismiss: { useFor: 'A card, sheet or message leaves the screen.',
    avoidFor: 'A failed step; use error.',
    fitsSeconds: [0.2, 0.9], underVoiceDb: 20 },
  send: { useFor: 'A message, form or payment leaves; it lands as it '
    + 'is sent.',
  avoidFor: 'A message that arrives; use notify.',
  fitsSeconds: [0.3, 1.2], underVoiceDb: 18 },
  count: { useFor: 'Each step of a counter, a timer or a list build.',
    avoidFor: 'A single event; use tap.',
    fitsSeconds: [0.08, 0.4], underVoiceDb: 24 },
  type: { useFor: 'Text appears letter by letter or a key is pressed.',
    avoidFor: 'Long typing at speed; thin it out, a sound on every '
      + 'letter tires the ear.',
    fitsSeconds: [0.06, 0.3], underVoiceDb: 24 },
  impact: { useFor: 'A title slam, a price landing or an object '
    + 'hitting the ground.',
  avoidFor: 'Soft or premium brands, and any moment under a voice '
    + 'that must be heard.',
  fitsSeconds: [0.7, 3], underVoiceDb: 8 },
  logo: { useFor: 'The logo or end card resolves; the last note is '
    + 'the logo landing.',
  avoidFor: 'Mid-film, or beside a brand song that already ends it.',
  fitsSeconds: [1.2, 4], underVoiceDb: 10 },
  celebrate: { useFor: 'A goal reached: a win, a milestone, an offer '
    + 'unlocked.',
  avoidFor: 'Serious subjects: health, money lost, legal.',
  fitsSeconds: [1, 3.5], underVoiceDb: 12 },
  progress: { useFor: 'A bar or step moves one stage forward.',
    avoidFor: 'The last stage; use success.',
    fitsSeconds: [0.2, 0.8], underVoiceDb: 22 },
};
