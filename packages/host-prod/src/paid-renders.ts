// A live host buys no render unless the record of jobs not yet collected
// is on storage that lasts: else a deploy would buy them again.
type Env = Record<string, string | undefined>;

/** The words for the operator, or null when paid renders may go. */
export function paidRendersRefused(env: Env = process.env): string | null {
  const live = env["MARKETING_OUTSIDE_TOOLS"] === "required";
  return live && !env["MARKETING_PAID_JOBS"]
    ? "paid renders are refused: set MARKETING_PAID_JOBS to a folder on "
      + "storage that survives a deploy" : null;
}
