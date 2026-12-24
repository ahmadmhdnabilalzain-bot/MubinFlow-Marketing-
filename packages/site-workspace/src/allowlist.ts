// The npm packages the agent may install: exact versions, from the
// allowlist file. GSAP (LEDGER 4dx), Remotion (5ap) and Lenis are never
// on it; a check here refuses them even if the file were edited.
import list from "./allowlist.json" with { type: "json" };
import { WorkspaceRefusal } from "./confine";

export type Pkg = { name: string; version: string };

/** The allowed packages and their exact versions. */
export const ALLOWED: Readonly<Record<string, readonly string[]>> =
  list.packages;

/** Names that are never installed, whatever the file says. */
const NEVER = new RegExp('^(gsap|@gsap/.+|remotion|@remotion/.+'
  + '|lenis|@studio-freight/lenis)$');

/** The top-level keys a `package.json` of a workspace may hold. */
const KEYS = new Set(["name", "version", "private", "type",
  "description", "scripts", "dependencies", "devDependencies"]);

/** Refuses a package not on the allowlist or not at its version. */
export function checkPackage(p: Pkg): void {
  if (NEVER.test(p.name)) {
    throw new WorkspaceRefusal("refused", `${p.name} is never used: the `
      + "open tools take its place (Motion, CSS scroll-driven "
      + "animation, Theatre.js; scroll stays native)");
  }
  const want = ALLOWED[p.name];
  if (want === undefined) {
    throw new WorkspaceRefusal("refused", `${p.name} is not on the `
      + `allowlist: ${Object.keys(ALLOWED).join(", ")}`);
  }
  if (!want.includes(p.version)) {
    throw new WorkspaceRefusal("refused", `${p.name} is allowed at `
      + `exactly ${want.join(" or ")}, not ${p.version}`);
  }
}

type Manifest = { dependencies?: Record<string, unknown>;
  devDependencies?: Record<string, unknown>; [k: string]: unknown };

/** Parses a `package.json` and checks that it names only allowed
 * packages at their versions, and no key that steers the install. */
export function checkManifest(text: string): Manifest {
  let m: Manifest;
  try { m = JSON.parse(text) as Manifest; } catch {
    throw new WorkspaceRefusal("bad-input", "package.json is not JSON");
  }
  if (m === null || typeof m !== "object" || Array.isArray(m)) {
    throw new WorkspaceRefusal("bad-input", "package.json is not an object");
  }
  const bad = Object.keys(m).filter((k) => !KEYS.has(k));
  if (bad.length > 0) {
    throw new WorkspaceRefusal("refused", `package.json may not hold `
      + `${bad.slice(0, 5).join(", ")}`);
  }
  for (const k of ["dependencies", "devDependencies"] as const) {
    for (const [name, v] of Object.entries(m[k] ?? {})) {
      checkPackage({ name, version: String(v) });
    }
  }
  return m;
}

const REGISTRY = "https://registry.npmjs.org/";

type Entry = { resolved?: string; integrity?: string; inBundle?: boolean;
  version?: string; name?: string };

/** A package of the lockfile is a tarball of the npm registry, with
 * its checksum; one bundled in another package has no address. */
function fromRegistry(key: string, p: Entry): boolean {
  // A bundled package has no address of its own; one that names an
  // address is judged like any other, whatever it says of itself.
  if (p.inBundle === true && p.resolved === undefined) return true;
  const name = p.name ?? key.split("node_modules/").pop() ?? "";
  const file = `${name.split("/").pop()}-${p.version}.tgz`;
  return typeof p.resolved === "string" && typeof p.integrity === "string"
    && p.resolved === `${REGISTRY}${name}/-/${file}`;
}

/** Judges a lockfile that came with a starter: everything it names is
 * a tarball of the npm registry with its checksum, and nothing else (no
 * link, no git, no other address). Its root must equal `package.json`,
 * which is checked against the allowlist: `npm ci` fails if not. */
export function checkLockfile(text: string): void {
  let l: { lockfileVersion?: unknown; packages?: Record<string,
    Entry & { link?: boolean }> };
  try { l = JSON.parse(text); } catch {
    throw new WorkspaceRefusal("bad-input", "package-lock.json is not "
      + "JSON");
  }
  if (![2, 3].includes(l.lockfileVersion as number) || !l.packages) {
    throw new WorkspaceRefusal("bad-input", "package-lock.json is not "
      + "a version 2 or 3 lockfile");
  }
  for (const [k, p] of Object.entries(l.packages)) {
    if (k === "") continue;
    if (p.link === true || !fromRegistry(k, p)) {
      throw new WorkspaceRefusal("refused", "the lockfile names "
        + `${k.slice(0, 80)} from outside the npm registry`);
    }
  }
}

/** The manifest with the packages added, exact, each in its place. */
export function withPackages(m: Manifest, add: Pkg[]): Manifest {
  const dependencies = { ...(m.dependencies ?? {}) };
  const devDependencies = { ...(m.devDependencies ?? {}) };
  for (const p of add) {
    checkPackage(p);
    const dev = ["vite", "@vitejs/plugin-react", "typescript"]
      .includes(p.name);
    (dev ? devDependencies : dependencies)[p.name] = p.version;
    delete (dev ? dependencies : devDependencies)[p.name];
  }
  return { private: true, type: "module", ...m, dependencies,
    devDependencies };
}
