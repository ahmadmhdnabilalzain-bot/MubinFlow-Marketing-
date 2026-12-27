// The start-up check of the settings: one message names every setting
// that is not there, before the host takes work. Never a value.
import path from "node:path";
import type { HostConfig } from "./config";
import { usedSecrets } from "./config";
import { SETTINGS, type Setting } from "./settings-list";

type Env = Record<string, string | undefined>;

/** The variables the configuration itself names, in place of the
 * defaults, and those of the secrets its switched-on parts use. */
function settingsFor(c: HostConfig): Setting[] {
  const renamed: Record<string, string> = { DATABASE_URL:
    c.database.urlEnv, MARKETING_SECRETS_KEY: c.database.secretsKeyEnv };
  const listed = SETTINGS.map((s) => ({ ...s,
    name: renamed[s.name] ?? s.name }));
  const secrets = [...new Set(usedSecrets(c))].map((n): Setting => ({
    name: c.secrets[n]!, what: `value of the secret "${n}"`,
    need: "optional", off: `the part that uses "${n}" is not connected` }));
  return [...listed, ...secrets];
}

export type SettingsReport = { ok: boolean; message: string;
  required: string[]; optional: string[] };

/** What is missing; `ok` is false when the host must not take work. */
export function checkSettings(c: HostConfig, env: Env): SettingsReport {
  const production = env["MARKETING_OUTSIDE_TOOLS"] === "required";
  const gone = settingsFor(c).filter((s) => !env[s.name]);
  const must = (s: Setting) => s.need === "always"
    || (s.need === "production" && production);
  const line = (s: Setting) => `  ${s.name}: ${s.what}; without it: ${s.off}`;
  const jobs = env["MF_JOBS_ROOT"];
  // a relative folder is another folder for each program's start
  const relative = jobs && !path.isAbsolute(jobs)
    ? [{ name: "MF_JOBS_ROOT", what: "must be an absolute path",
      need: "always" as const, off: "every chat turn is refused" }] : [];
  const required = [...gone.filter(must), ...relative];
  const optional = gone.filter((s) => !must(s));
  const block = (title: string, list: Setting[]) => (list.length
    ? [title, ...list.map(line)] : []);
  const message = [
    ...block("settings missing and REQUIRED (nothing is taken up):",
      required),
    ...block("settings not set (optional):", optional),
  ].join("\n") || "settings: all set";
  return { ok: required.length === 0, message,
    required: required.map((s) => s.name),
    optional: optional.map((s) => s.name) };
}
