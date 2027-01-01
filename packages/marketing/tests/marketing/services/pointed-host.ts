// The tool host of the tests: a scripted agent gives the points of a talk
// call, as a real one does. A test of the refusal passes `points` itself.
import {
  marketingTeamTalkRun as teamRun, marketingToolHost as host,
  type MarketingTeamSeats,
} from "../../../src/marketing";
import { ALL_POINTS } from "../../../../../tools/lib/points-testkit.mjs";

const TALK = ["consult", "consult_answer", "talk_close"];

export const pointedInput = (name: string, input: unknown) =>
  TALK.includes(name) && typeof input === "object" && input !== null
    && !("points" in input) ? { ...input, points: ALL_POINTS } : input;

export const marketingToolHost: typeof host = (...a) => {
  const made = host(...a);
  return { ...made, forRun: (run) => {
    const h = made.forRun(run);
    return { ...h, call: (name, input) =>
      h.call(name, pointedInput(name, input)) };
  } };
};

type Reply = Record<string, unknown> | null;
const given = async (got: Promise<unknown>) => {
  const r = await got as Reply;
  return r === null || "points" in r ? r : { ...r, points: ALL_POINTS };
};

/** The team queue's run, its stand-in seats giving their points. */
export const marketingTeamTalkRun: typeof teamRun = (s, c, seats, at) =>
  teamRun(s, c, { ...seats,
    decide: (...a) => given(seats.decide(...a)),
    confirm: (...a) => given(seats.confirm(...a)),
    ...(seats.takeBack ? { takeBack: async (...a) => {
      const r = await seats.takeBack!(...a);
      return given(Promise.resolve(typeof r === "string"
        ? JSON.parse(r) : r));
    } } : {}) } as MarketingTeamSeats,
  at);

/** The times a silent seat is due, one per look at one store: at once,
 * 10 and 60 minutes on; further looks stay at the last. */
export const dueTimes = (from: string) => {
  const looked = new WeakMap<object, number>();
  return (store: object) => {
    const n = looked.get(store) ?? 0;
    looked.set(store, n + 1);
    return new Date(Date.parse(from)
      + [0, 10, 60][Math.min(n, 2)]! * 60_000).toISOString();
  };
};
