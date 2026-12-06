// The one timer: a call that does not answer in time gives `otherwise`.
/** Runs `run`; a throw, a refusal to answer or silence for `ms`
 * milliseconds gives `otherwise`. */
export function marketingIntakeWithin<T>(
  ms: number, run: () => Promise<T> | T, otherwise: T,
): Promise<T> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(otherwise), ms);
    Promise.resolve().then(run).then(
      (v) => { clearTimeout(timer); resolve(v); },
      () => { clearTimeout(timer); resolve(otherwise); });
  });
}
