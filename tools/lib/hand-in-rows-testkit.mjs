// A scripted model's answer to the hand-in gate, as a real one gives
// it: told which documents it has not spoken for, it sends its own
// sentence for each in `used` and hands in again.
const ASKED = /add to \\?`used\\?` your own sentence for (.+?): what/;

export function answering(r) {
  return { ...r, dispatch: async (name, input) => {
    const first = await r.dispatch(name, input);
    const asked = ASKED.exec(first.text ?? '');
    if (!asked) return first;
    const used = asked[1].split(', ').map((one) => {
      const [artifact, version] = one.split('@');
      return { ref: { artifact, version: Number(version) },
        words: `I take from ${artifact} ${version} what this step needs.` };
    });
    return r.dispatch(name, { ...input, used });
  } };
}
