// What the application is told by its environment. No code of the
// application names a host: this is the one place that chooses.
export type HostConfig =
  | { kind: "file"; folder: string }
  /** The production host: the file that configures it (data). */
  | { kind: "prod"; file: string };

export type AppConfig = {
  host: HostConfig;
  /** The development sign-in form is on (never in production). */
  devSignIn: boolean;
  supabase: { url: string; anonKey: string } | null;
  /** The public address of the application, for email links. */
  origin: string;
};

type Env = Record<string, string | undefined>;

/** Reads the configuration; says plainly what is missing. */
export function readConfig(env: Env = process.env):
  { ok: true; config: AppConfig } | { ok: false; message: string } {
  const kind = env.MARKETING_HOST ?? "file";
  if (kind !== "file" && kind !== "prod") {
    return { ok: false, message: `The host "${kind}" is not built yet.` };
  }
  const folder = env.MARKETING_RUN_FOLDER;
  const file = env.MARKETING_HOST_CONFIG;
  if (kind === "file" && !folder) {
    return { ok: false,
      message: "MARKETING_RUN_FOLDER names the run folder; it is unset." };
  }
  if (kind === "prod" && !file) {
    return { ok: false, message: "MARKETING_HOST_CONFIG names the "
      + "production host's configuration file; it is unset." };
  }
  if (env.MARKETING_AUTH === "scripted"
    && env.NODE_ENV === "production") {
    return { ok: false, message: "The scripted sign-in is refused in "
      + "production: unset MARKETING_AUTH." };
  }
  if (env.MARKETING_ADS_FIXTURE && env.NODE_ENV === "production") {
    return { ok: false, message: "The recorded ads door is refused in "
      + "production: unset MARKETING_ADS_FIXTURE." };
  }
  const flag = env.MARKETING_DEV_SIGNIN === "1";
  if (flag && env.NODE_ENV === "production") {
    return { ok: false, message: "The development sign-in is refused in "
      + "production: unset MARKETING_DEV_SIGNIN." };
  }
  const url = env.SUPABASE_URL;
  const anonKey = env.SUPABASE_ANON_KEY;
  const host: HostConfig = kind === "prod"
    ? { kind: "prod", file: file! } : { kind: "file", folder: folder! };
  return { ok: true, config: { host,
    devSignIn: flag, origin: env.APP_ORIGIN ?? "http://localhost:3000",
    supabase: url && anonKey ? { url, anonKey } : null } };
}
