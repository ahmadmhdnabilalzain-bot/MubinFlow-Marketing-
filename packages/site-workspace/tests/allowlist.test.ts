import { describe, expect, it } from "vitest";
import {
  ALLOWED, checkManifest, checkPackage, withPackages,
} from "../src/allowlist";
import { WorkspaceRefusal } from "../src/confine";

const refused = (f: () => unknown) => {
  try { f(); } catch (e) {
    return e instanceof WorkspaceRefusal ? e.message : "other";
  }
  return "";
};

describe("the allowlist", () => {
  it("holds the eighteen named, each at an exact version", () => {
    expect(Object.keys(ALLOWED).sort()).toEqual([
      "@dimforge/rapier3d-compat",
      "@fontsource-variable/bricolage-grotesque",
      "@fontsource-variable/noto-kufi-arabic", "@react-three/drei",
      "@react-three/fiber", "@react-three/postprocessing",
      "@theatre/core", "@theatre/studio", "@vitejs/plugin-react", "lenis",
      "motion", "opentype.js", "postprocessing", "react", "react-dom",
      "three", "typescript",
      "vite"]);
    expect(ALLOWED.motion).toEqual(["15.0.2", "12.23.24", "12.43.0"]);
    for (const vs of Object.values(ALLOWED)) {
      for (const v of vs) expect(v).toMatch(/^\d+\.\d+\.\d+$/);
    }
  });
  it("never holds GSAP, and refuses it by name", () => {
    expect(Object.keys(ALLOWED).some((n) => /gsap/i.test(n))).toBe(false);
    expect(refused(() => checkPackage({ name: "gsap",
      version: "3.12.5" }))).toMatch(/never used/);
    expect(refused(() => checkPackage({ name: "@gsap/react",
      version: "2.1.0" }))).toMatch(/never used/);
  });
  it("accepts only the exact version", () => {
    checkPackage({ name: "vite", version: ALLOWED.vite![0] as string });
    expect(refused(() => checkPackage({ name: "vite",
      version: "8.0.0" }))).toMatch(/exactly/);
    expect(refused(() => checkPackage({ name: "left-pad",
      version: "1.3.0" }))).toMatch(/not on the allowlist/);
  });
  it("judges a package.json: no other package, no steering key", () => {
    const ok = JSON.stringify({ name: "x", dependencies:
      { react: ALLOWED.react![0] } });
    expect(checkManifest(ok).name).toBe("x");
    expect(refused(() => checkManifest("{"))).toMatch(/not JSON/);
    expect(refused(() => checkManifest(JSON.stringify({ dependencies:
      { react: "^19.0.0" } })))).toMatch(/exactly/);
    expect(refused(() => checkManifest(JSON.stringify({ dependencies:
      { x: "git+https://example.com/x.git" } })))).toMatch(/allowlist/);
    expect(refused(() => checkManifest(JSON.stringify({ overrides:
      { react: "1.0.0" } })))).toMatch(/may not hold/);
    expect(refused(() => checkManifest("[]"))).toMatch(/not an object/);
  });
  it("adds packages exact, build tools to the dev ones", () => {
    const m = withPackages({ name: "x" }, [
      { name: "react", version: ALLOWED.react![0] as string },
      { name: "vite", version: ALLOWED.vite![0] as string }]);
    expect(m.dependencies).toEqual({ react: ALLOWED.react![0] });
    expect(m.devDependencies).toEqual({ vite: ALLOWED.vite![0] });
    expect(m.private).toBe(true);
  });
});
