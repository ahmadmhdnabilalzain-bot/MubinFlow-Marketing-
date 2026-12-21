// Share: the native share sheet where the browser has one, otherwise
// the link is copied. Every path ends in a named result the page can
// show; none throws. A visitor who closes the sheet is not an error.
export interface ShareData { title?: string; text?: string; url: string }
export type ShareResult = "shared" | "copied" | "cancelled" | "failed";

export interface ShareEnv {
  share?: ((d: ShareData) => Promise<void>) | undefined;
  canShare?: ((d: ShareData) => boolean) | undefined;
  writeText?: ((t: string) => Promise<void>) | undefined;
  /** Last resort for pages without the async clipboard. */
  execCopy?: ((t: string) => boolean) | undefined;
}

/** Reads what this browser offers, as plain functions. */
export function shareEnvOf(win: Window): ShareEnv {
  const n = win.navigator as Navigator & {
    canShare?: (d: ShareData) => boolean;
  };
  const doc = win.document;
  return {
    share: typeof n.share === "function" ? (d) => n.share(d) : undefined,
    canShare: typeof n.canShare === "function" ? (d) => n.canShare!(d) :
      undefined,
    writeText: n.clipboard?.writeText ? (t) => n.clipboard.writeText(t) :
      undefined,
    execCopy: (t) => {
      // Selecting the copy takes the focus; give it back afterwards so
      // a keyboard visitor stays on the button they pressed.
      const prev = doc.activeElement as HTMLElement | null;
      const a = doc.createElement("textarea");
      a.value = t; a.setAttribute("readonly", "");
      a.style.cssText = "position:fixed;opacity:0;top:0";
      doc.body.append(a); a.select();
      try { return doc.execCommand("copy"); }
      catch { return false; } finally {
        a.remove(); prev?.focus?.({ preventScroll: true });
      }
    },
  };
}

export async function shareLink(d: ShareData,
  env: ShareEnv): Promise<ShareResult> {
  if (env.share && (env.canShare ? env.canShare(d) : true)) {
    try { await env.share(d); return "shared"; }
    catch (e) {
      if ((e as { name?: string }).name === "AbortError") return "cancelled";
      // Any other failure falls through to copying the link.
    }
  }
  if (env.writeText) {
    try { await env.writeText(d.url); return "copied"; } catch { /* below */ }
  }
  try { if (env.execCopy?.(d.url)) return "copied"; } catch { /* below */ }
  return "failed";
}

export interface ShareButton { dispose: () => void }

export function mountShare(button: HTMLElement, data: () => ShareData,
  onResult?: (r: ShareResult) => void): ShareButton {
  const win = button.ownerDocument.defaultView!;
  // One sheet at a time: a second click while one is open would be
  // refused by the browser and fall through to a surprise copy.
  let busy = false;
  const run = (): void => {
    if (busy) return;
    busy = true;
    void shareLink(data(), shareEnvOf(win)).then((r) => {
      button.dataset["shareResult"] = r; onResult?.(r);
    }).finally(() => { busy = false; });
  };
  button.addEventListener("click", run);
  return { dispose: () => button.removeEventListener("click", run) };
}
