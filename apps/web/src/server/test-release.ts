// The one way past the release gate that is not a passed practice round:
// a setting for browser proofs with made-up clients. A production server
// does not start with it, and there it opens nothing.
type Env = Record<string, string | undefined>;

const SET = "MARKETING_TEST_OPEN_RELEASE";
const live = (env: Env) => env["NODE_ENV"] === "production"
  || env["MARKETING_HOST"] === "prod";

export const releaseOpenedForTest = (env: Env): boolean =>
  env[SET] === "1" && !live(env);

export const testReleaseRefusal = (env: Env): string | null =>
  env[SET] !== undefined && live(env)
    ? `not starting: ${SET} is for browser proofs only; unset it.` : null;

/** Ends the process here, out of the file the edge build also reads. */
export function stopIfTestRelease(env: Env = process.env) {
  const refusal = testReleaseRefusal(env);
  if (!refusal) return;
  console.error(refusal);
  process.exit(1);
}
