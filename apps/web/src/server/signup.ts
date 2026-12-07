// Opens the sign-up world over the host, by file address, once, and
// refuses it where it must not run: the scripted e-mail proof is for
// development and the browser tests, never production.
import path from "node:path";
import { pathToFileURL } from "node:url";
import { kit } from "./host";
import type { SignupWorld } from "./signup-world";

export type { SignupWorld };

export async function signupWorld(): Promise<SignupWorld> {
  if (process.env.NODE_ENV === "production"
    && process.env.MARKETING_SIGNUP !== "scripted") {
    throw new Error("Sign-up has no real e-mail provider wired yet: "
      + "the scripted one is off in production.");
  }
  const file = path.join(process.cwd(), "src", "server",
    "signup-world.ts");
  const mod = await import(/* webpackIgnore: true */
    /* turbopackIgnore: true */ pathToFileURL(file).href) as
    { world(k: Awaited<ReturnType<typeof kit>>): Promise<SignupWorld> };
  return mod.world(await kit());
}
