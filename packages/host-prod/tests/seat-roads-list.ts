// Every file of the server that can reach a model, with the walks of
// seat-roads.test.ts that cover it, or why it is not walked yet.
type Road = { walks: string[]; notWalked?: string };

const SUPPORT = ["support, no order, none bought",
  "support, no order, website bought", "support, on a website order",
  "support, on a social order"];
const MEDIA = "a maker's HTTP (fal, google, elevenlabs, runpod) with a "
  + "key from the vault: needs a whole host";
const ADS = ["ads reader panel", "ads click cap"];


export const SEAT_ROADS: Record<string, Road> = {
  "worker-service/src/support-draft.ts": { walks: SUPPORT },
  "worker-service/src/watch-seats.ts": { walks: ["watch-after watcher",
    "watch-after rewrite"] },
  "host-prod/src/model-ask.ts": { walks: ADS,
    notWalked: "askOf writes through the loop, held by 4ts; team decide "
      + "and read-back are held by 4ts too" },
  "host-prod/src/services.ts": { walks: ["intake sorter",
    "intake sorter, through the built host", "intake file reader"] },
  "host-prod/src/build.ts": { walks: ["intake picture looker"],
    notWalked: "agent runs and the mail reader need a job of a real "
      + "host" },
  "runner/src/index.ts": { walks: [],
    notWalked: "exports only" },
  "runner/src/sorter.ts": { walks: ["intake sorter"] },
  "runner/src/sdk-session.ts": { walks: [],
    notWalked: "the last program itself: stood in by every walk" },
  "runner/src/door-session.ts": { walks: ["intake picture looker",
    "intake chat watch"] },
  "runner/src/council-member.ts": { walks: [],
    notWalked: "no server caller found" },
  "runner/src/floor-seats.ts": { walks: [],
    notWalked: "no server caller found" },
  "arabic-gate/src/seats-live.ts": { walks: [],
    notWalked: "called by tools/arabic-gate.mjs, not by the server" },
  "host-prod/src/comment-wiring.ts": { walks: [],
    notWalked: "the comment reader needs a website order's change "
      + "request on a whole host" },
  "host-prod/src/vendors.ts": { walks: [], notWalked: MEDIA },
  "host-prod/src/film-part.ts": { walks: [], notWalked: MEDIA },
  "host-prod/src/first-shot.ts": { walks: [], notWalked: MEDIA },
  "host-prod/src/note-source.ts": { walks: [], notWalked: MEDIA },
};
