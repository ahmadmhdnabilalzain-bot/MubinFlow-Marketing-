// The knowledge map holds to the owner's own files (W-POOL-3, LEDGER
// 4on, 4tt-4tz): every rule file is carried or left out with a reason,
// the door's modules agree with the pool, packs and files serve the
// services 4on names.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { open, REPO, SERVICES, staleScoped } from "./lib/knowledge-pool.mjs";
import { loadMap, coverageFaults, staleLeftOut, KNOWLEDGE_FILES }
  from "./lib/pool-map.mjs";
import { doorFaults, packFaults, fileFaults, repoFaults }
  from "./lib/pool-checks.mjs";
import { assemble } from "./lib/model-door.mjs";

const map = () => structuredClone(loadMap(REPO));
const door = () => JSON.parse(fs.readFileSync(path.join(REPO,
  "org/model-door.json"), "utf8"));
const read = (rel) => fs.readFileSync(path.join(REPO, rel), "utf8");
const put = (root, rel, text) => {
  fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
  fs.writeFileSync(path.join(root, rel), text);
};

// ---- 1. coverage: every org rule file is carried or left out ----

test("1: the org rule files that govern making are in the pool", () => {
  for (const f of ["cd-rubric", "copy-gate", "pre-make", "gen-models",
    "service-scope", "product-names", "mistakes-of-agents"]) {
    assert.ok(KNOWLEDGE_FILES.includes(`org/${f}.json`), f);
    assert.ok(fs.existsSync(path.join(REPO, `pool/website/rules/org/${f}.json`))
      || fs.existsSync(path.join(REPO, `pool/website/review-bar/org/${f}.json`))
      || fs.existsSync(path.join(REPO,
        `pool/website/order-steps/org/${f}.json`)), f);
  }
});

test("1: every org/*.json and docs/standards file is in a list", () => {
  assert.deepEqual(coverageFaults(REPO, loadMap(REPO)), []);
  assert.deepEqual(staleLeftOut(REPO, loadMap(REPO)), []);
  assert.deepEqual(staleScoped(REPO, loadMap(REPO)), []);
  const out = loadMap(REPO).leftOut;
  for (const f of ["org/judging-hold.json", "org/seat-work.json",
    "org/prices.json", "org/pack-services.json",
    "org/pack-file-services.json", "docs/owner/",
    "docs/plan/", "HANDOVER.md", "agents/"]) {
    assert.ok(out.some((o) => o.match === f && o.why.length > 8), f);
  }
  assert.ok(out.some((o) => o.match.startsWith("docs/ledger/")));
});

function bare() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "pool3-"));
  put(root, "org/known.json", "{}\n");
  put(root, "docs/standards/s.md", "# S\n\nText of the standard.\n");
  return { root, map: { leftOut: [{ match: "org/known.json",
    why: "a gate of the checker, not a rule" }] } };
}

test("planted: an org json in neither list fails", () => {
  const { root, map: m } = bare();
  assert.deepEqual(coverageFaults(root, m), []);
  put(root, "org/new-rule.json", "{}\n");
  assert.match(coverageFaults(root, m)[0], /org\/new-rule.json: neither/);
});

test("planted: a docs/standards file of another kind fails", () => {
  const { root, map: m } = bare();
  put(root, "docs/standards/extra.json", "{}\n");
  assert.match(coverageFaults(root, m)[0], /standards\/extra.json/);
});

test("planted: a left-out row with no reason, or one also carried, fails",
  () => {
    const { root, map: m } = bare();
    m.leftOut[0].why = "";
    assert.match(coverageFaults(root, m)[0], /no reason/);
    m.leftOut = [{ match: "docs/standards/s.md", why: "kept out by hand" }];
    assert.ok(coverageFaults(root, m).some((f) =>
      /both in the pool and left out/.test(f)));
  });

test("planted: a rule file dropped from the map is a fault of the build",
  () => {
    const m = map();
    m.leftOut = m.leftOut.filter((o) => o.match !== "org/prices.json");
    assert.match(coverageFaults(REPO, m).join("\n"), /org\/prices.json/);
  });

test("planted: a left-out row for a file that is gone is a fault", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "pool3-"));
  put(root, "org/pack-services.json", JSON.stringify({ packs: {} }));
  put(root, "org/knowledge-map.json", JSON.stringify({ sources: [],
    leftOut: [{ match: "org/gone.json", why: "was a gate, now removed" }] }));
  assert.deepEqual(repoFaults(root).filter((f) => /leftOut/.test(f)),
    ["leftOut org/gone.json: no such file"]);
});

// ---- 2. the door's module list and the rules segments agree ----

test("2: per service the door's modules and the pool's documents agree",
  () => {
    assert.deepEqual(doorFaults(REPO, loadMap(REPO), door()), []);
    const s = loadMap(REPO).services;
    assert.ok(s["social-content"].rules.includes("seo-geo-bans"));
    for (const v of SERVICES.filter((x) => x !== "seo-geo")) {
      assert.ok(s[v].rules.includes("ui-bans-judge"), v);
    }
    assert.ok(!s["seo-geo"].rules.includes("ui-bans-judge"));
    const files = open("social-content", "rules").files.map((f) => f.path);
    assert.ok(files.includes("docs/standards/seo-geo-bans.md"));
  });

test("planted: a module whose document is not in the pool fails", () => {
  const m = map();
  const r = m.sources.find((x) => x.match === "docs/standards/seo-geo-bans");
  r.services = r.services.filter((x) => x !== "social-content");
  assert.match(doorFaults(REPO, m, door()).join("\n"),
    /social-content: module seo-geo-bans is carried but/);
});

test("planted: a document in the pool of a service lacking its module fails",
  () => {
    const m = map();
    m.services["seo-geo"].rules.push("logo-bans");
    assert.ok(doorFaults(REPO, m, door()).some((f) =>
      /seo-geo: module logo-bans is carried but/.test(f)));
    const n = map();
    n.services.website.rules = n.services.website.rules
      .filter((x) => x !== "ui-bans-judge");
    assert.ok(doorFaults(REPO, n, door()).some((f) =>
      /website: .*ui-bans-judge.* module ui-bans-judge is not carried/
        .test(f)));
  });

test("2: a call of every service carries the modules it names", () => {
  for (const s of SERVICES) {
    const k = assemble("copywriter", REPO, { service: s });
    const ids = loadMap(REPO).services[s].rules;
    assert.deepEqual(k.rules.modules.map((x) => x.id).sort(),
      [...ids].sort(), s);
  }
});

// ---- 3. a pack serves the services 4on says ----

test("3: every pack of the map serves what 4on says", () => {
  assert.deepEqual(packFaults(REPO, loadMap(REPO)), []);
  const m = loadMap(REPO);
  const rule = (d) => m.sources.find((r) => r.match === d && !r.pattern);
  // replies are the ads management service's (4uo); the connect and
  // publishing route serves both social services (4un)
  assert.deepEqual(rule("skills/community").services,
    ["social-campaigns"]);
  assert.deepEqual(rule("skills/zernio").services,
    ["social-content", "social-campaigns"]);
  assert.ok(rule("skills/film-editor").services
    .includes("pictures-and-video"));
  assert.ok(!rule("skills/web-developer").services
    .includes("pictures-and-video"));
  assert.ok(!rule("skills/studio-catalogue").services.includes("seo-geo"));
});

test("planted: a pack in a service 4on does not name fails", () => {
  const m = map();
  m.sources.find((r) => r.match === "skills/community")
    .services = ["social-content", "social-campaigns"];
  assert.match(packFaults(REPO, m)[0], /community: map says/);
  const n = map();
  n.sources = n.sources.filter((r) => r.match !== "skills/zernio"
    || r.pattern);
  assert.match(packFaults(REPO, n)[0], /zernio: no rule in the map/);
});

// ---- 4. a scoped file sits in its services only ----

// the pinned count is the files that org/pack-file-services.json gives a
// narrower service scope than their pack; a pin moves only with a page
test("4: the scoped files are in their services only", () => {
  assert.deepEqual(fileFaults(REPO, loadMap(REPO)), []);
  const rows = JSON.parse(read("org/pack-file-services.json")).packs;
  const scoped = Object.entries(rows).flatMap(([pack, list]) =>
    list.flatMap((r) => r.files.map((f) =>
      (f.startsWith("skills/") ? f : `skills/${pack}/${f}`))));
  assert.equal(scoped.length, 16);
  for (const f of scoped) assert.ok(fs.existsSync(path.join(REPO, f)), f);
  assert.ok(fs.existsSync(path.join(REPO, "pool/social-content",
    "craft/skills/copywriter/playbooks/social-captions.md")));
  assert.ok(!fs.existsSync(path.join(REPO, "pool/website",
    "craft/skills/copywriter/playbooks/social-captions.md")));
});

test("planted: a scoped file given to every service fails", () => {
  const m = map();
  const f = "skills/copywriter/playbooks/paid-ad-copy.md";
  m.sources = m.sources.filter((r) => r.match !== f);
  assert.match(fileFaults(REPO, m).join("\n"), /paid-ad-copy.md: in /);
});
