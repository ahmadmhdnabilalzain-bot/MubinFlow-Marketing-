// What a talk's state means, apart from the engine that moves it: it
// loads nothing, so a tool that only asks this needs no TypeScript.

/** Confirmed, ruled "does not stand", and neither acted on nor stopped. */
export const waits = (t) => t.state === 'confirmed' && t.stands === false
  && !t.acted && !t.stopped;

/** Still this matter's talk: not confirmed, or ruled and not acted on.
 * Nothing new opens on the matter while it is. */
export const unsettled = (t) => t.state !== 'confirmed' || waits(t);

/** Every word the manager ruled, the answers to questions among them. */
export const ruledText = (t) => [...new Set(t.turns
  .filter((x) => x.kind === 'ruling').map((x) => x.text))].join('\n');
