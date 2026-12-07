// Opens the sign-up world over the host, by file address, once, and
// refuses it where it must not run: the scripted e-mail proof is for
// development and the browser tests, never production.
import { kit } from "./host";
import { loadServer } from "./load";
import type { SignupWorld } from "./signup-world";

export type { SignupWorld };

export async function signupWorld(): Promise<SignupWorld> {
  if (process.env.NODE_ENV === "production"
    && process.env.MARKETING_SIGNUP !== "scripted") {
    throw new Error("Sign-up has no real e-mail provider wired yet: "
      + "the scripted one is off in production.");
  }
  const mod = await loadServer<{ world(k: Awaited<ReturnType<
    typeof kit>>): Promise<SignupWorld> }>("signup-world.ts");
  return mod.world(await kit());
}
