// Stable text in the cached system prompt (call cost, 5br): what stands
// after the mark is a text every call of the step carries unchanged, such
// as the numbered rule sections. It is cached with the system text, never
// sent in the task, and not read for the call's actions.
export const STABLE_MARK = "\n\n<!-- stable text, the same on every call "
  + "of the step -->\n\n";

export const withStable = (system, stable = []) => stable.length
  ? [system, ...stable].join(STABLE_MARK) : system;

/** The system text without its stable part. */
export const unstable = (system) => String(system).split(STABLE_MARK)[0];
