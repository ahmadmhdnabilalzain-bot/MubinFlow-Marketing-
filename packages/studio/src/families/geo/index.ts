import type { Family } from '../../family';
import { CASES } from './cases';
import { geoGlobe } from './globe';
import { geoRoute } from './route';

export { geoGlobe, geoRoute };

export const family: Family = {
  id: 'geo',
  title: 'Map route and globe arcs',
  components: [geoRoute, geoGlobe],
  cases: CASES,
  joins: [],
  moves: [],
  finishes: [],
};
