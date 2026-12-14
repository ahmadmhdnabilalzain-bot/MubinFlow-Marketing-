// Pure helpers, kept free of three so the overlay can load first.
import { STOPS, type DepthStop } from '../config';

/** Index of the stop nearest to progress p. */
export function nearestStop(p: number, stops: DepthStop[] = STOPS): number {
  let best = 0;
  stops.forEach((s, i) => {
    if (Math.abs(s.at - p) < Math.abs(stops[best].at - p)) best = i;
  });
  return best;
}
