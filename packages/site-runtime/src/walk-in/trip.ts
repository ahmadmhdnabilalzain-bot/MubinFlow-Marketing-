// One walk, in or out: how far along it is and when it has ended.
import { ease, mixPose } from "./rig";
import type { Pose } from "./pose";

export const TRAVEL_MS = 900;
/** The page opens here: the screen is all but full, and its words come
 * with it rather than after a bare frame. */
const LANDED = 0.9;

export interface Trip {
  leaf: number;
  t: number;
  dir: 1 | -1;
  end: Pose;
  done(): void;
}

/** Moves the walk on by `dt` and returns where the camera is. */
export function step(trip: Trip, dt: number, rest: Pose): {
  pose: Pose; over: boolean } {
  trip.t = Math.min(1, Math.max(0, trip.t + (trip.dir * dt) / TRAVEL_MS));
  // the aim runs ahead of the walk: the pressed screen is what the eye
  // is on from the first moment
  return { pose: mixPose(rest, trip.end, ease(trip.t),
    1 - (1 - trip.t) ** 3),
    over: trip.dir === 1 ? trip.t >= LANDED : trip.t === 0 };
}
