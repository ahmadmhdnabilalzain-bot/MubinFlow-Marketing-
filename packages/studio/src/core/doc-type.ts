// The shape of a documentation entry. The catalogue will be generated
// from DOC (doc.ts); a test runs every worked call and compares it.

export interface DocParam {
  readonly name: string;
  readonly limits: string;
  readonly default: string;
}

export interface DocEntry {
  readonly name: string;
  readonly purpose: string;
  readonly notFor: string;
  readonly params: readonly DocParam[];
  /** Numbers an agent needs (limits, defaults, results to expect). */
  readonly numbers: readonly string[];
  /** One worked call, run with every export of core in scope plus
   * `round(x, digits)`, which rounds every number inside x (default 4). */
  readonly call: string;
  /** What the call gives, after round(). */
  readonly expected: unknown;
}

export const p = (name: string, limits: string, dflt = 'none'): DocParam =>
  ({ name, limits, default: dflt });
