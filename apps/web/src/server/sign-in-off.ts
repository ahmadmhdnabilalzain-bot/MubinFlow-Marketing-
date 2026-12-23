// Which platforms have no sign-in on this host, so that a screen says
// they are coming instead of offering a button that leads nowhere.
import { kit } from "./host";

export async function signInOff(platforms: readonly string[]):
Promise<Set<string>> {
  try {
    const { connect } = await kit();
    return new Set(platforms.filter((p) => connect.why(p) !== null));
  } catch { return new Set(); } // no host to ask: nothing is marked
}
