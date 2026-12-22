// The art family: motion graphics drawn from a metaphor. A story film's
// picture is a whole world, not a card: see film.ts.
import type { Family } from '../../family';
import { storyArt } from './component';
import { storyRoom } from './room';

export const family: Family = { id: 'art', title: 'Motion art',
  components: [storyArt, storyRoom],
  cases: [], joins: [], moves: [], finishes: [] };
