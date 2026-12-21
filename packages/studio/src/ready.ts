/** Anything a family started at import (a solver, say) pushes its
 * promise onto `__studioWait`. The page runtime and Node callers
 * await this before the first frame. */
export const whenStudioReady = () => Promise.all(
  (globalThis as { __studioWait?: Promise<unknown>[] }).__studioWait
    ?? []);
