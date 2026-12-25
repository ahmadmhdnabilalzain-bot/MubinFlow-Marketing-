// A production server must have somewhere to keep talks (LEDGER 5bz):
// the host's database, or a service folder. Without either they would
// sit in memory and be gone at the next restart.
const NO_STORE = "not starting: chats would be kept in memory only "
  + "and lost at a restart. Configure the database host, or set "
  + "MARKETING_SERVICE_FOLDER to a folder that survives restarts.";
type Env = Record<string, string | undefined>;

export function talkStoreRefusal(env: Env,
  host: "prod" | "file"): string | null {
  if (env["NODE_ENV"] !== "production" || host === "prod"
    || env["MARKETING_SERVICE_FOLDER"] || env["MARKETING_RUN_FOLDER"]) {
    return null;
  }
  return NO_STORE;
}

/** Ends the process here, out of the file the edge build also reads. */
export function stopIfNoTalkStore(env: Env = process.env) {
  // read from the settings alone: opening the host is not for start-up
  const refusal = talkStoreRefusal(env,
    env["MARKETING_HOST"] === "prod" ? "prod" : "file");
  if (!refusal) return;
  console.error(refusal);
  process.exit(1);
}
