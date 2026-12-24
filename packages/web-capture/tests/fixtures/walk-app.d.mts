/** The types of walk-app.mjs, for the tests written in TypeScript. */
export function startApp(): Promise<{
  /** "METHOD path" of every request. */
  url: string; hits: string[]; close(): Promise<unknown>;
}>;
