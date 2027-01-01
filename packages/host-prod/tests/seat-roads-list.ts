// Every file of the server that can reach a model, with the walks of
// seat-roads.test.ts that cover it, or why it is not walked yet.
type Road = { walks: string[]; notWalked?: string };

const SUPPORT = ["support, no order, none bought",
  "support, no order, website bought", "support, on a website order",
  "support, on a social order"];
const NO_SEAT = "asks no seat of its own: the maker's seat is walked "
  + "through vendors.ts";
const ADS = ["ads reader panel", "ads click cap"];


export const SEAT_ROADS: Record<string, Road> = {
  "worker-service/src/support-draft.ts": { walks: SUPPORT },
  "worker-service/src/watch-seats.ts": { walks: ["watch-after watcher",
    "watch-after rewrite"] },
  "host-prod/src/model-ask.ts": { walks: [...ADS, "ads creatives writer",
    "search copy writer", "team decide seat"] },
  "host-prod/src/services.ts": { walks: ["intake sorter",
    "intake sorter, through the built host", "intake file reader"] },
  "host-prod/src/build.ts": { walks: ["intake picture looker",
    "mail reader", "agent run of a website order"] },
  "runner/src/index.ts": { walks: [],
    notWalked: "exports only" },
  "runner/src/sorter.ts": { walks: ["intake sorter"] },
  "runner/src/sdk-session.ts": { walks: [],
    notWalked: "the last program itself: stood in by every walk" },
  "runner/src/door-session.ts": { walks: ["intake picture looker",
    "intake chat watch"] },
  "runner/src/council-member.ts": { walks: [],
    notWalked: "no server caller found" },
  "runner/src/metered-seat.ts": { walks: [],
    notWalked: "no server caller found" },
  "arabic-gate/src/seats-live.ts": { walks: [],
    notWalked: "called by tools/arabic-gate.mjs, not by the server" },
  "host-prod/src/comment-wiring.ts": { walks: ["comment reader"] },
  "host-prod/src/vendors.ts": {
    walks: ["media maker, the prompt's writer"] },
  "host-prod/src/film-part.ts": { walks: [], notWalked: NO_SEAT },
  "host-prod/src/first-shot.ts": { walks: [], notWalked: NO_SEAT },
  "host-prod/src/note-source.ts": { walks: [], notWalked: NO_SEAT },
  "host-prod/src/ads-doors.ts": { walks: [
    "ads creatives writer",
    "ads reader panel",
    "ads click cap"] },
  "host-prod/src/ads-edit.ts": { walks: ["ads reader panel"] },
  "host-prod/src/order-words.ts": { walks: [],
    notWalked: "starts no seat: it reads the order's records before one" },
  "host-prod/src/chat-talk-clock.ts": { walks: [],
    notWalked: "walked on its own in seat-chat-clock.test.ts: it asks "
      + "the tools' own claude" },
  "host-prod/src/gate.ts": { walks: ["release gate readers"] },
  "host-prod/src/gate-seat.ts": { walks: ["release gate readers"] },
  "host-prod/src/gate-talks-step.ts": { walks: [
    "release gate talk, taken up"] },
  "host-prod/src/job-rows-step.ts": { walks: [],
    notWalked: "no model call of its own: releases held pieces " },
  "host-prod/src/release-hold.ts": { walks: [],
    notWalked: "no model call of its own: compares the built files " },
  "host-prod/src/points-seat.ts": { walks: [],
    notWalked: "no door of its own: asks through readerOf of model-ask; "
      + "walked on its own in points-seat.test.ts, through the real "
      + "door with the model command stood in" },
  "host-prod/src/search-doors.ts": { walks: [],
    notWalked: "no door of its own: asks through askOf of model-ask, "
      + "handed to it by runner-wiring" },
  "host-prod/src/website-open.ts": { walks: [],
    notWalked: "no model call: records the client's yes on the order "
      + "with a pure function of the read-back tool" },
  "host-prod/src/queue.ts": { walks: [
    "agent run of a website order"] },
  "host-prod/src/runner-wiring.ts": { walks: ["search copy writer"] },
  "host-prod/src/team-decide-step.ts": { walks: ["team decide seat"] },
  "host-prod/src/support-promise-step.ts": { walks: [
    "support, on a website order"] },
  "host-prod/src/worker.ts": { walks: [
    "consent reader, the worker's"] },
  "host-prod/src/logo-host.ts": { walks: [],
    notWalked: "walked on its own in seat-order-flows.test.ts, the "
      + "logo order" },
  "host-prod/src/runner-orders.ts": { walks: [],
    notWalked: "walked on its own in seat-order-flows.test.ts, the "
      + "website order" },
  "host-prod/src/website-makers.ts": { walks: [],
    notWalked: "walked on its own in seat-order-flows.test.ts, the "
      + "website order" },
  "worker-service/src/ads-asks.ts": { walks: [],
    notWalked: "no model call of its own: its askOf is the record of what "
      + "was asked " },
  "worker-service/src/ads-dates.ts": { walks: [],
    notWalked: "no model call of its own: its askOf is the record of what "
      + "was asked " },
  "worker-service/src/client-comments.ts": { walks: [],
    notWalked: "no model call of its own: files comments " },
  "worker-service/src/logo-standin.ts": { walks: [],
    notWalked: "no model call of its own: a stand-in " },
  "worker-service/src/search-quiet.ts": { walks: [],
    notWalked: "no model call of its own: keeps a silent ask for later " },
  "worker-service/src/support-hook.ts": { walks: [
    "support, on a website order"] },
  "worker-service/src/watch-after-hook.ts": { walks: [
    "watch-after watcher",
    "watch-after rewrite"] },
  "worker-service/src/cli.ts": { walks: [],
    notWalked: "joins the worker to claudeWatchAfter, walked in "
      + "watch-seats.ts " },
  "worker-service/src/index.ts": { walks: [],
    notWalked: "exports only " },
  "runner/src/consent-reader.ts": { walks: [
    "consent reader, the worker's"] },
  "runner/src/intake-watch.ts": { walks: ["intake chat watch"] },
  "runner/src/intake-looker.ts": { walks: ["intake picture looker"] },
  "runner/src/intake-agents.ts": { walks: [
    "mail reader",
    "intake chat watch"] },
  "runner/src/intake-ruler.ts": { walks: [],
    notWalked: "walked in apps/web tests/seat-roads-web.test.ts" },
  "runner/src/intake-seats.ts": { walks: [],
    notWalked: "walked in apps/web tests/seat-roads-web.test.ts" },
  "runner/src/intake-usage.ts": { walks: [],
    notWalked: "names the job; asks nothing " },
  "runner/src/loop-session.ts": { walks: [],
    notWalked: "exported; no server code under src calls it " },
  "runner/src/runner.ts": { walks: ["agent run of a website order"] },
};
