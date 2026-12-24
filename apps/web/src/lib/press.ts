// A press that agrees to something: sent once, by the person, never
// queued or resent by itself (LEDGER 5bz).
export type Pressed = { sent: false } | { sent: true; code?: string };

export async function press(send: () =>
  Promise<{ ok: boolean; code?: string | undefined } | undefined>):
  Promise<Pressed> {
  try {
    const r = await send();
    if (!r) return { sent: false };
    return r.ok ? { sent: true } : { sent: true, code: r.code ?? "other" };
  } catch (e) {
    console.warn("not sent", e);
    return { sent: false };
  }
}

type Chooser = { querySelectorAll(s: string):
  Iterable<{ files?: { length: number } | null }> };

/** Whether a file is chosen in the form and not yet sent. */
export const fileChosen = (form: Chooser | null): boolean =>
  !!form && [...form.querySelectorAll("input[type=file]")]
    .some((f) => (f.files?.length ?? 0) > 0);

/** This page's address saying what the server said. */
export function told(href: string, code?: string) {
  const u = new URL(href);
  u.searchParams.delete(code ? "r" : "e");
  u.searchParams.set(code ? "e" : "r", code ?? "ok");
  return u;
}

/** The page read again with what the server said, as a posted form. */
export function answer(code?: string) {
  window.location.assign(told(window.location.href, code));
}
