// Types of the spend ledger (tools/lib/spend.mjs) for the packages.
/** Where spend lines go: MF_SPEND_ROOT, a temp folder under a test
 * runner, else the repository's spend/. */
export function spendRoot(
  env?: Record<string, string | undefined>): string;
