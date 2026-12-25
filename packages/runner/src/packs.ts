// Read-only access to the packs an agent lists, and to nothing else.
// A path is `<pack-id>/<file>`; it is resolved, its real path checked
// to lie inside that pack, and only then read. No write exists here.
import {
  existsSync, lstatSync, readdirSync, readFileSync, realpathSync,
} from "node:fs";
import path from "node:path";
import type { AgentPack } from "./definition";
import { ROLE_FILE, ROLE_PACK } from "./knowledge";

const MAX_BYTES = 200_000;
const MAX_HITS = 100;

/** A refusal the model reads as data. */
export class PackRefusal extends Error {}

/** Turns a glob into a regular expression over `/` paths. */
export function globToRegExp(glob: string): RegExp {
  let out = "";
  for (let i = 0; i < glob.length; i += 1) {
    const c = glob[i] as string;
    if (c === "*" && glob[i + 1] === "*") {
      i += 1;
      if (glob[i + 1] === "/") i += 1;
      out += "(?:.*/)?";
    } else if (c === "*") out += "[^/]*";
    else if (c === "?") out += "[^/]";
    else out += c.replace(/[.+^${}()|[\]\\]/g, "\\$&");
  }
  return new RegExp(`^${out}$`);
}

/** The packs of one agent, readable and nothing more. */
export class PackAccess {
  readonly read_: Set<string> = new Set();
  private readonly roots = new Map<string, string>();
  private readonly hide = new Map<string, (rel: string) => boolean>();

  /** `role` is the agent's own file, readable as `my-role/role.md`. */
  constructor(packs: AgentPack[], private readonly role?: string) {
    for (const p of packs) {
      this.roots.set(p.id, realpathSync(p.dir));
      if (p.hide) this.hide.set(p.id, p.hide);
    }
  }

  /** Every pack file read so far, as `<pack>/<file>`. */
  filesRead(): string[] { return [...this.read_].sort(); }

  /** The packs by id. */
  ids(): string[] { return [...this.roots.keys()]; }

  private roleVirtual(v: string): boolean {
    return this.role !== undefined
      && v.replace(/^\.?\//, "") === `${ROLE_PACK}/${ROLE_FILE}`;
  }

  private resolve(virtual: string): { pack: string; abs: string;
    rel: string } {
    const clean = virtual.replace(/^\.?\//, "");
    const [pack, ...rest] = clean.split("/");
    const root = this.roots.get(pack ?? "");
    if (!pack || !root) {
      throw new PackRefusal(`no such pack; the packs are: ${
        this.ids().join(", ")}`);
    }
    const abs = path.resolve(root, rest.join("/"));
    if (abs !== root && !abs.startsWith(`${root}${path.sep}`)) {
      throw new PackRefusal("that path leaves its pack");
    }
    const real = existsSync(abs) ? realpathSync(abs) : abs;
    if (real !== root && !real.startsWith(`${root}${path.sep}`)) {
      throw new PackRefusal("that path leaves its pack");
    }
    const rel = path.relative(root, real).split(path.sep).join("/");
    if (this.hide.get(pack)?.(rel)) {
      throw new PackRefusal("no such file in the pack");
    }
    return { pack, abs: real, rel };
  }

  /** Reads one file of a pack, with optional 1-based line window. */
  read(virtual: string, offset?: number, limit?: number): string {
    if (this.roleVirtual(virtual) && this.role !== undefined) {
      this.read_.add(`${ROLE_PACK}/${ROLE_FILE}`);
      const lines = this.role.split("\n");
      if (offset === undefined && limit === undefined) return this.role;
      const from = Math.max(1, offset ?? 1) - 1;
      return lines.slice(from, from + (limit ?? 2000)).join("\n");
    }
    const r = this.resolve(virtual);
    if (!existsSync(r.abs) || !lstatSync(r.abs).isFile()) {
      throw new PackRefusal("no such file in the pack");
    }
    let text = readFileSync(r.abs, "utf8");
    if (text.length > MAX_BYTES && offset === undefined) {
      text = text.slice(0, MAX_BYTES)
        + "\n[cut: read it again with offset and limit]";
    }
    this.read_.add(`${r.pack}/${r.rel}`);
    if (offset === undefined && limit === undefined) return text;
    const lines = text.split("\n");
    const from = Math.max(1, offset ?? 1) - 1;
    return lines.slice(from, from + (limit ?? 2000)).join("\n");
  }

  private files(pack: string): string[] {
    const root = this.roots.get(pack) as string;
    return readdirSync(root, { recursive: true, withFileTypes: true })
      .filter((e) => e.isFile() && !e.isSymbolicLink())
      .map((e) => path.relative(root, path.join(e.parentPath, e.name))
        .split(path.sep).join("/"))
      .filter((rel) => !this.hide.get(pack)?.(rel)).sort();
  }

  /** Files whose `<pack>/<file>` path matches the glob. */
  glob(pattern: string): string[] {
    const re = globToRegExp(pattern.replace(/^\.?\//, ""));
    const mine = this.role === undefined ? []
      : [`${ROLE_PACK}/${ROLE_FILE}`];
    return [...this.ids().flatMap((p) => this.files(p)
      .map((f) => `${p}/${f}`)), ...mine]
      .filter((v) => re.test(v)).slice(0, 500);
  }

  /** Lines matching a regular expression, in one pack or all. */
  grep(pattern: string, where?: string): string[] {
    let re: RegExp;
    try { re = new RegExp(pattern.replace(/^\(\?i\)/, ""), "i"); } catch {
      throw new PackRefusal("the pattern is not a regular expression");
    }
    const hits: string[] = [];
    let more = 0;
    const take = (l: string, at: string) => {
      if (!re.test(l)) return;
      if (hits.length < MAX_HITS) hits.push(`${at}:${l.slice(0, 300)}`);
      else more += 1;
    };
    const told = () => more === 0 ? hits : [...hits, `[${more} more lines `
      + "match: name one pack or narrow the pattern]"];
    if (this.role !== undefined && (!where || where === ROLE_PACK)) {
      this.role.split("\n").forEach((l, i) =>
        take(l, `${ROLE_PACK}/${ROLE_FILE}:${i + 1}`));
      if (where === ROLE_PACK) return told();
    }
    const ids = where ? [this.resolve(where).pack] : this.ids();
    for (const p of ids) {
      for (const f of this.files(p)) {
        const lines = readFileSync(this.resolve(`${p}/${f}`).abs, "utf8")
          .split("\n");
        lines.forEach((l, i) => take(l, `${p}/${f}:${i + 1}`));
      }
    }
    return told();
  }
}
