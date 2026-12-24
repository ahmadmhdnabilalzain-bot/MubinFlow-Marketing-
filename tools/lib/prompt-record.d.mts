/** A metered request as the usage gateway sees it. */
export type MeteredRequest = { provider: string; method?: string;
  path?: string; json?: unknown; model?: string };
/** The door: {} for a call that makes nothing from words; { why } to
 * refuse it; { promptSha } once a sound record is spent on it. */
export function takeRecord(request: MeteredRequest, dir: string,
  lines: readonly object[]): { why?: string; promptSha?: string };
