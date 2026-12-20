// The keys a web push is signed with: VAPID_PUBLIC_KEY,
// VAPID_PRIVATE_KEY and VAPID_SUBJECT in the environment, never in
// the code. Without them push is off (the bell still works). Tests
// make a throwaway pair with `fresh`; nothing else does.
import webpush from "web-push";

export type Vapid = { publicKey: string; privateKey: string;
  subject: string };
type Env = Record<string, string | undefined>;

/** The signing keys, or null when push is off. */
export function vapidOf(env: Env = process.env): Vapid | null {
  const publicKey = env.VAPID_PUBLIC_KEY;
  const privateKey = env.VAPID_PRIVATE_KEY;
  const subject = env.VAPID_SUBJECT;
  return publicKey && privateKey && subject
    ? { publicKey, privateKey, subject } : null;
}

/** A new pair, for tests and for the live run only. */
export function fresh(): { publicKey: string; privateKey: string } {
  const k = webpush.generateVAPIDKeys();
  return { publicKey: k.publicKey, privateKey: k.privateKey };
}
