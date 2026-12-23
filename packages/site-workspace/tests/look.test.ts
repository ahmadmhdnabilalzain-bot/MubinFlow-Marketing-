// The last door before a build: agent code that draws a thing is
// refused, a starter without its pictures and models is not built, and
// an honest page with a supplied file passes.
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { lookBeforeBuild, record, shaOf } from "../src/look";
import { WorkspaceTree } from "../src/tree";

let home: string;
let tree: WorkspaceTree;
beforeEach(() => {
  home = mkdtempSync(path.join(tmpdir(), "look-"));
  tree = new WorkspaceTree(path.join(home, "files"));
});
afterEach(() => rmSync(home, { recursive: true, force: true }));

const why = () => {
  try { lookBeforeBuild(tree, home); return ""; }
  catch (e) { return (e as Error).message; }
};

const PASS: [string, string][] = [["index.html", "<main><h1>Hi</h1></main>"],
  ["src/a.tsx", "import * as THREE from 'three';\n"
    + "const l = new THREE.TextureLoader();\n"
    + "export const p = () => new THREE.PlaneGeometry(1, 1);\n"],
  ["src/sky.js", "import * as THREE from 'three';\n"
    + "export const s = new THREE.Mesh(new THREE.SphereGeometry(9),\n"
    + "  new THREE.MeshBasicMaterial({ side: THREE.BackSide }));\n"]];

const DRAWN: [string, string, string, RegExp][] = [
  ["inline svg", "index.html", "<svg><path d='M0 0'/></svg>", /SVG/],
  ["data svg", "src/s.css", "a{background:url(data:image/svg+xml,x)}",
    /data:svg/],
  ["class", "src/a.js", "import * as T from 'three';\n"
    + "new T.CylinderGeometry(1, 1, 2);", /CylinderGeometry/],
  ["built-up name", "src/b.js", "import * as T from 'three';\n"
    + "new T['Box' + 'Geometry'](1, 1, 1);", /built-up/],
  ["jsx", "src/c.jsx", "export default () => <mesh><boxGeometry/></mesh>;",
    /boxGeometry/],
  ["drei", "src/d.jsx", "import { Sphere } from '@react-three/drei';\n"
    + "export default () => <Sphere/>;", /Sphere/],
  ["extrude", "src/e.js", "import { ExtrudeGeometry } from 'three';\n"
    + "new ExtrudeGeometry();", /ExtrudeGeometry/],
  ["BackSide elsewhere", "src/f.js", "import * as T from 'three';\n"
    + "const side = T.BackSide;\nnew T.Mesh(new T.SphereGeometry(1),\n"
    + "  new T.MeshBasicMaterial());", /SphereGeometry/],
  ["canvas", "src/g.js", "c.getContext('2d').arc(0, 0, 9, 0, 6);", /2D/],
  ["shader", "src/h.js", "export const f = `float sdbottle(vec3 p){\n"
    + "return 1.0;}`;", /distance function/],
  ["model text", "public/m.gltf", "{}", /record/],
  ["outside library", "src/i.js", "import 'https://cdn.x/three.js';",
    /not listed/],
];

describe("the build's look", () => {
  it("passes a page of listed kinds", () => {
    for (const [p, c] of PASS) tree.write(p, c);
    expect(why()).toBe("");
  });
  for (const [name, file, code, message] of DRAWN) {
    it(`refuses ${name}`, () => {
      tree.write(file, code);
      expect(why()).toMatch(message);
    });
  }
  it("passes a file with a record", () => {
    tree.write("public/mark.svg", "<svg/>");
    record(home, [shaOf(Buffer.from("<svg/>"))]);
    expect(why()).toBe("");
  });
  it("stops, naming each file a starter lacks", () => {
    record(home, [], { from: "web-developer/templates/cap-perf-starter",
      to: "" });
    tree.write("public/poster-wide.webp", "x");
    expect(why()).toContain("public/models/product.glb");
    expect(why()).toContain("public/poster-tall.webp");
    expect(why()).not.toContain("public/poster-wide.webp");
  });
});
