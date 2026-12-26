/// <reference types="node" />
// Who decides between two agents decides on the ruling model (LEDGER
// 5dh): one row of org/runtime.json, met at each model door while a
// ruling is asked for. A door calls marketingModelNow on the model it
// is about to use and records what that returns.
import { AsyncLocalStorage } from "node:async_hooks";
import runtime from "../../../org/runtime.json";

const deciding = new AsyncLocalStorage<true>();

/** `run()`, every model call in it a manager's decision. */
export const marketingAsRuling = <T>(run: () => T): T =>
  deciding.run(true, run);

/** The model a call made for `model` goes out on. */
export const marketingModelNow = (model: string): string =>
  deciding.getStore() ? runtime.rulingModel : model;

/** `ask`, as the way a ruling is asked for. */
export const marketingRuling = <A extends unknown[], R>(
  ask: (...a: A) => R) => (...a: A): R => deciding.run(true,
  () => ask(...a));
