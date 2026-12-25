// One walk, in or out: how far along it is and when it has ended.
import { ease, mixPose } from "./rig";
import type { Pose } from "./pose";

export const TRAVEL_MS = 1150;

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
  return { pose: mixPose(rest, trip.end, ease(trip.t)),
    over: trip.t === (trip.dir === 1 ? 1 : 0) };
}
