// Live visitor cursors (multiplayer presence), off unless an order
// turns it on, with a relay the site's own host runs (see ../../../
// relay). No name, no tracking, no storage.
export {
  ID_RE, MAX_BYTES, ROOM_RE, isGone, newId, readMessage, roomOf,
  type Gone, type Message, type Move,
} from "./protocol";
export {
  ease, makePeers, makeSender, type Peer, type Peers,
} from "./peers";
export {
  mountLiveCursors, offReason, type LiveCursors, type LiveOptions,
} from "./mount";
