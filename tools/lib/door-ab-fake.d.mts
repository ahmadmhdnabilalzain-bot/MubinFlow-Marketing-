// Types for the TypeScript tests that import this module.
export function fakeSeat(textOf?: (message: string) => string):
  (cmd: string, args: string[]) => unknown;
