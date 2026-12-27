// Opens the sign-up world over the host, by file address, once, and
// refuses it where it must not run: the scripted e-mail proof is for
// development and the browser tests, never production.
import { ConfigError, kit } from "./host";
import { loadServer } from "./load";
import { NO_PAY_KEYS, standInRefused } from "./pay-start";
import type { SignupWorld } from "./signup-world";

export type { SignupWorld };

/** The door for someone signing up: it needs an e-mail provider, and in
 * production nobody is signed up without one, nor can payment keys be
 * missing while payments are on. */
export async function signupWorld(): Promise<SignupWorld> {
  if (process.env.NODE_ENV === "production"
    && process.env.MARKETING_SIGNUP !== "scripted") {
    throw new ConfigError("Sign-up has no real e-mail provider wired yet: "
      + "the scripted one is off in production.");
  }
  const w = await clientWorld();
  // the keys named may still not open: then no real provider was chosen
  if (w.provider !== "stripe" && standInRefused()) {
    throw new ConfigError(NO_PAY_KEYS);
  }
  return w;
}

/** What a signed-in client's pages read and do: the same service over
 * the store. In production it sends no scripted code, and without Stripe
 * nobody takes money (`livePayOnly`). */
export async function clientWorld(): Promise<SignupWorld> {
  const mod = await loadServer<{ world(k: Awaited<ReturnType<
    typeof kit>>): Promise<SignupWorld> }>("signup-world.ts")
    .catch((e: unknown) => {
      if ((e as { code?: string }).code === "ERR_MODULE_NOT_FOUND") {
        throw new ConfigError("Sign-up loads TypeScript files as Node "
          + "does: start the app with NODE_OPTIONS=--import=tsx "
          + "(npm run dev and npm run start set it).");
      }
      throw e;
    });
  return mod.world(await kit());
}
