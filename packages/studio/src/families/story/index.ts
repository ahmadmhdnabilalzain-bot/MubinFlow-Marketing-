// The story family: the drawn moments of a short story film (a message
// thread, notifications, a record, a search, a time, the close) on one
// shared ground. No other family draws a product-like moment from words.
import type { Family } from '../../family';
import { cases } from './cases';
import { storyAlerts } from './alerts';
import { storyApp } from './app';
import { storyBackdrop } from './backdrop';
import { storyChat } from './chat';
import { storyClock } from './clock';
import { storyEnd } from './end';
import { storyPile } from './pile';
import { storyRecord } from './record';
import { storySystems } from './systems';
import { storyWords } from './words';

export const family: Family = {
  id: 'story',
  title: 'Story films',
  components: [storyBackdrop, storyWords, storyChat, storyAlerts,
    storyRecord, storyPile, storyClock, storyEnd, storySystems, storyApp],
  cases,
  joins: [],
  moves: [],
  finishes: [],
};
