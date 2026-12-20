// The keys a web push is signed with. In production they come from
// the environment and are never in the code; anywhere else a pair is
// made when first asked for, so development and the tests need none.
import webpush from "web-push";

export type Vapid = { publicKey: string; privateKey: string;
  subject: string };
type Env = Record<string, string | undefined>;
type Slot = { __mubinVapid?: Vapid };

/** The signing keys, or null when none are set in production. */
export function vapidOf(env: Env = process.env): Vapid | null {
  const publicKey = env.MARKETING_VAPID_PUBLIC;
  const privateKey = env.MARKETING_VAPID_PRIVATE;
  const subject = env.MARKETING_VAPID_SUBJECT ?? "https://localhost";
  if (publicKey && privateKey) return { publicKey, privateKey, subject };
  if (env.NODE_ENV === "production") return null;
  const g = globalThis as unknown as Slot;
  return (g.__mubinVapid ??= { ...fresh(), subject });
}

/** A new pair, for development and for tests. */
export function fresh(): { publicKey: string; privateKey: string } {
  const k = webpush.generateVAPIDKeys();
  return { publicKey: k.publicKey, privateKey: k.privateKey };
}
