// The job name of a client's intake chat. It imports nothing, so that
// the web app may bundle it.

// a client id as the contract has it (MarketingClientId)
const CLIENT_ID = /^[a-z0-9][a-z0-9-]{1,62}$/;

/** The job name of a client's intake chat, before and beside any order:
 * the id as it is, so no two clients share a folder. A name is refused. */
export function intakeJob(client) {
  if (typeof client !== 'string' || !CLIENT_ID.test(client)) {
    throw new Error(`chat folder: not a client id: ${String(client)}`);
  }
  return `INT-intake-${client}`;
}
