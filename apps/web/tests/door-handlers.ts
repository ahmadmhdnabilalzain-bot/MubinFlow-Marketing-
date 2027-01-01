// What a route's handlers hold: its own files under app/, and the server
// files those import. Read as text, for door-trace.test.ts.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const APP = fileURLToPath(new URL("../src/app", import.meta.url));
const ROSTER = (JSON.parse(readFileSync(new URL("../../../org/org.json",
  import.meta.url), "utf8")) as { agents: { id: string }[] }).agents
  .map((a) => a.id);
const read = (f: string) => readFileSync(f, "utf8");

const door = (f: string) => /(^|\/)(page\.tsx|route\.tsx?)$/.test(f)
  || (/\.tsx?$/.test(f)
    && /^["']use server["']/m.test(read(path.join(APP, f))));
const routeOf = (f: string) => `/${f.replace(/\/?[\w-]+\.tsx?$/, "")}`
  .replace(/\/$/, "") || "/";

/** Each route's own files. */
export const ROUTE_FILES = new Map<string, string[]>();
for (const f of (readdirSync(APP, { recursive: true }) as string[])
  .filter(door)) {
  const r = routeOf(f);
  ROUTE_FILES.set(r, [...ROUTE_FILES.get(r) ?? [], path.join(APP, f)]);
}

const imported = (file: string) => [...read(file).matchAll(
  /(?:from|import\()\s*["'](\.[^"']*)["']/g)].flatMap((m) => {
  const base = path.resolve(path.dirname(file), m[1]!);
  if (!base.includes(`${path.sep}server${path.sep}`)) return [];
  const found = [`${base}.ts`, `${base}.tsx`, `${base}/index.ts`]
    .find((f) => existsSync(f));
  return found ? [found] : [];
});

/** An alert's agent is who is told of a fault, not who runs the route. */
const ALERTED = /\bseverity\s*:\s*["']\w+["'],\s*agent\s*:\s*["'][a-z-]+["']/g;

/** The roster seats a handler's text names as its own. */
export const seatsIn = (text: string) => [...new Set([...text
  .replace(ALERTED, "").matchAll(
    /(?:\b(?:role|seat|agent)\s*:|\bTOLD\s*=)\s*["']([a-z-]+)["']/g)]
  .map((m) => m[1]!).filter((s) => ROSTER.includes(s)))];

/** The text of the route's handlers, and the roster seats it names. */
export function handlersOf(route: string) {
  const own = ROUTE_FILES.get(route) ?? [];
  const text = [...own, ...own.flatMap(imported)].map(read).join("\n");
  return { text, seats: seatsIn(text) };
}
