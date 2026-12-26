// A turn that gives up on a model call really stops it, and a call that
// shows life is not given up on (LEDGER 5bz). Whatever runs the model
// reads the turn here, through all the code between.
import { AsyncLocalStorage } from "node:async_hooks";

// one store for the whole process, bundled and loaded code alike
const KEY = Symbol.for("mubinflow.turn-stop");
const turns = globalThis[KEY] ??= new AsyncLocalStorage();

/** Runs `fn` as a turn: `signal` stops it, `beat` hears it is alive. */
export const inTurn = (turn, fn) => turns.run(turn, fn);

/** The client message this turn answers, where the host named it. */
export const turnMessage = () => turns.getStore()?.message;
/** Every client message this turn's one reply is made for. */
export const turnMessages = () => turns.getStore()?.messages;
/** Their words, in the same order, where the host gave them. */
export const turnTexts = () => turns.getStore()?.texts;
/** The messages the reply being made answers. */
export function turnAnswers() {
  const turn = turns.getStore();
  return turn?.answered ?? turn?.messages;
}
/** The messages whose words this turn writes to the record. */
export const turnSaying = () => turns.getStore()?.saying
  ?? turns.getStore()?.messages;
/** What a try of a message put aside says of it, to the agent. */
export const turnRetry = () => turns.getStore()?.retry;
/** Says which of the turn's messages the reply was made for. */
export function turnAnswered(ids) {
  const turn = turns.getStore();
  if (turn) turn.answered = ids;
}

/** Tells the turn this call is alive; nothing outside a turn. */
export const turnBeat = () => turns.getStore()?.beat ?? (() => {});

/** Calls `stop` when the turn gives up; returns how to stop waiting. */
export function onStop(stop) {
  const signal = turns.getStore()?.signal;
  if (!signal) return () => {};
  if (signal.aborted) stop();
  else signal.addEventListener("abort", stop, { once: true });
  return () => signal.removeEventListener("abort", stop);
}

export function killOnStop(child) {
  const off = onStop(() => child.kill("SIGKILL"));
  child.on?.("close", off);
}
