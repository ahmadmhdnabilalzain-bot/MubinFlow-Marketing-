export function inTurn<T>(turn: { signal: AbortSignal;
  beat: () => void }, fn: () => T): T;
export function turnBeat(): () => void;
export function onStop(stop: () => void): () => void;
export function killOnStop(child: { kill(signal: "SIGKILL"): unknown;
  on?: (event: "close", fn: () => void) => unknown }): void;
