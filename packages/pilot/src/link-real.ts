// Links, each run, the platforms the decisions file names under
// `link`: the client's token from its variable goes to Meta's
// connector, which checks it, finds the Page and the Instagram
// account, and seals it. The secrets vault of a run does not outlive
// the run, so the link is made again each time; a link already made
// is replaced, never doubled. No consent is recorded here: none was
// given to the pilot.
import type { Decisions } from "./decisions";
import type { Pilot } from "./host";

/** Links every platform the file names for real. */
export async function linkReal(p: Pilot, d: Decisions):
  Promise<{ ok: true; linked: string[] } | { ok: false;
    message: string }> {
  const linked: string[] = [];
  for (const platform of p.real) {
    const t = p.tokenFor(platform);
    if (!t.ok) return { ok: false, message: `linking ${platform}: ${
      t.message}` };
    const l = await p.ports.connector.link(p.host.capabilities.link,
      d.client, { platform: platform as never, wayIn: "operator-app",
        credential: t.token, accountLabelData: "linked from the pilot",
        consents: [] });
    if (!l.ok) return { ok: false, message: `linking ${platform}: ${
      l.code}: ${l.message}` };
    linked.push(platform);
  }
  return { ok: true, linked };
}
