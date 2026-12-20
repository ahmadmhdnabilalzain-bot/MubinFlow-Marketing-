// Pool scoping (LEDGER 4uo, 4ul): comment and DM replies belong to the
// ads service, so zernio's order steps reach social-campaigns; the app's
// own design docs reach the website only; scheduling stays in content.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const mapFile = path.join(ROOT, "org/knowledge-map.json");
const loadMap = () => JSON.parse(fs.readFileSync(mapFile, "utf8"));
const APP = ["docs/standards/app-design",
  "docs/standards/app-design-study"];
const SCHED = "skills/social-media-manager/playbooks/"
  + "schedule-and-publish.md";

/** Faults of a map: [] when it holds to the three rules. */
export function mapFaults(map) {
  const out = [];
  const z = map.sources.find((s) => s.match === "skills/zernio"
    && s.segment === "order-steps");
  if (!z?.services?.includes("social-campaigns")) {
    out.push("zernio order-steps lacks social-campaigns");
  }
  for (const m of APP) {
    for (const s of map.sources.filter((x) => x.match === m)) {
      const extra = (s.services ?? []).filter((v) => v !== "website");
      if (extra.length) out.push(`${m} reaches ${extra.join(",")}`);
    }
  }
  return out;
}

/** Faults of a built pool: `has(service, rel)` says a copy exists. */
export function poolFaults(services, has) {
  const out = [];
  for (const s of services) {
    for (const f of ["app-design.md", "app-design-study.md"]) {
      if (s !== "website" && has(s, `docs/standards/${f}`)) {
        out.push(`${f} is in ${s}`);
      }
    }
  }
  if (!has("social-content", SCHED)) out.push("schedule-and-publish "
    + "missing from social-content");
  return out;
}

const SEGS = ["rules", "craft", "studies", "order-steps", "review-bar",
  "taste"];
const hasCopy = (s, rel) => SEGS.some((g) => fs.existsSync(
  path.join(ROOT, "pool", s, g, rel)));
const SERVICES = () => fs.readdirSync(path.join(ROOT, "pool"),
  { withFileTypes: true }).filter((e) => e.isDirectory())
  .map((e) => e.name);

test("the map holds to the three scoping rules", () => {
  assert.deepEqual(mapFaults(loadMap()), []);
});

test("the built pool holds to them", () => {
  assert.ok(hasCopy("social-campaigns",
    "skills/zernio/comments-api.md"));
  assert.deepEqual(poolFaults(SERVICES(), hasCopy), []);
});

test("a broken map or pool is caught", () => {
  const a = loadMap();
  a.sources.find((s) => s.match === "skills/zernio"
    && s.segment === "order-steps").services = ["social-content"];
  assert.match(mapFaults(a).join(), /zernio order-steps lacks/);
  const b = loadMap();
  b.sources.find((s) => s.match === APP[0]).services
    .push("social-campaigns");
  assert.match(mapFaults(b).join(), /app-design reaches social-camp/);
  const c = loadMap();
  c.sources.find((s) => s.match === APP[1]).services.push("seo-geo");
  assert.match(mapFaults(c).join(), /app-design-study reaches seo-geo/);
  const none = () => false;
  assert.match(poolFaults(["website"], none).join(),
    /schedule-and-publish missing/);
  const leak = (s, rel) => rel.endsWith("app-design.md")
    || (s === "social-content" && rel === SCHED);
  assert.match(poolFaults(["website", "seo-geo"], leak).join(),
    /app-design.md is in seo-geo/);
});
