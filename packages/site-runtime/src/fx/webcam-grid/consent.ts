// The only door to the camera. Nothing here runs a camera call on its
// own: `request` needs a real (trusted) button click, and every other
// path stops the tracks. The site cookie store has no camera category
// and this unit may not change it, so the choice is not written to it:
// each use is a fresh press plus the browser's own permission prompt.
// When the visitor withdraws their cookie choice (store reset) a running
// camera stops. Nothing is stored or sent from here.
import type { Store } from "../../consent";

export type CameraState =
  "idle" | "asking" | "live" | "denied" | "unavailable";
type Media = Pick<MediaDevices, "getUserMedia">;
export type Press = Pick<Event, "isTrusted" | "type">;

export interface GateOptions { media?: Media | null; store?: Store }
export interface CameraGate {
  state(): CameraState;
  request(press: Press): Promise<MediaStream | null>;
  stop(): void;
  subscribe(fn: (s: CameraState) => void): () => void;
  dispose(): void;
}

export const CAMERA_CONSTRAINTS: MediaStreamConstraints = {
  audio: false,
  video: { facingMode: "user", width: { ideal: 640 },
    height: { ideal: 480 } },
};

const DENIED = new Set(["NotAllowedError", "SecurityError",
  "PermissionDeniedError"]);
export const isDenial = (e: unknown): boolean =>
  DENIED.has((e as { name?: string } | null)?.name ?? "");

const defaultMedia = (): Media | null =>
  typeof navigator === "undefined" ? null : navigator.mediaDevices ?? null;

export function createCameraGate(o: GateOptions = {}): CameraGate {
  const media = o.media === undefined ? defaultMedia() : o.media;
  let state: CameraState = "idle";
  let live: MediaStream | null = null, ticket = 0;
  const subs = new Set<(s: CameraState) => void>();
  const set = (s: CameraState) => {
    if (s === state) return;
    state = s;
    for (const f of subs) f(s);
  };
  const end = (s: MediaStream) => s.getTracks().forEach((t) => t.stop());
  function stop() {
    ticket++;
    if (live) end(live);
    live = null;
    if (state === "live" || state === "asking") set("idle");
  }
  async function request(press: Press) {
    if (!press.isTrusted || press.type !== "click") return null;
    if (state === "live" || state === "asking") return live;
    if (!media) { set("unavailable"); return null; }
    const mine = ++ticket;
    set("asking");
    try {
      const s = await media.getUserMedia(CAMERA_CONSTRAINTS);
      if (mine !== ticket) { end(s); return null; }
      live = s; set("live");
      // The device ends on its own (unplugged, or permission withdrawn
      // in the browser): leave "live" and stop, don't show a frozen frame.
      s.getTracks().forEach((t) => t.addEventListener?.("ended", () => {
        if (live === s) stop();
      }, { once: true }));
      return s;
    } catch (e) {
      if (mine === ticket) set(isDenial(e) ? "denied" : "unavailable");
      return null;
    }
  }
  const off = o.store?.subscribe((s) => { if (!s.decided) stop(); });
  return {
    state: () => state, request, stop,
    subscribe(fn) { subs.add(fn); return () => { subs.delete(fn); }; },
    dispose() { off?.(); stop(); subs.clear(); },
  };
}
