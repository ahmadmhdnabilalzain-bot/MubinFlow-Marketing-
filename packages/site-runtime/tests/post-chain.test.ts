import { describe, expect, it, vi } from "vitest";

// Both builders set up the composer the same way: the scene, depth of
// field, bloom, the output pass. The graded one adds its own passes
// after that, and only those.
const made: string[] = [];
const klass = (name: string) => class {
  uniforms = { focus: { value: 0 },
    tDither: { value: { dispose() {} } } };
  enabled = true;
  constructor() { made.push(name); }
};
vi.mock("three/addons/postprocessing/EffectComposer.js", () => ({
  EffectComposer: class { addPass() {} setSize() {} render() {}
    dispose() {} constructor() { made.push("Composer"); } } }));
vi.mock("three/addons/postprocessing/RenderPass.js",
  () => ({ RenderPass: klass("Render") }));
vi.mock("three/addons/postprocessing/OutputPass.js",
  () => ({ OutputPass: klass("Output") }));
vi.mock("three/addons/postprocessing/BokehPass.js",
  () => ({ BokehPass: klass("Dof") }));
vi.mock("three/addons/postprocessing/UnrealBloomPass.js",
  () => ({ UnrealBloomPass: klass("Bloom") }));
vi.mock("three/addons/postprocessing/ShaderPass.js",
  () => ({ ShaderPass: klass("Grade") }));
import { buildPost } from "../src/shaders/post";
import { buildGradedPost } from "../src/web-b/post";

const env = { webgl: true, saveData: false, reducedMotion: false,
  dpr: 1, lowMemory: false, coarsePointer: false, width: 1280 } as never;
const renderer = { setPixelRatio() {}, getSize: (v: { set(a: number,
  b: number): unknown }) => v.set(100, 100) } as never;
const args = [renderer, {} as never, {} as never, env] as const;

describe("one chain for both builders", () => {
  it("builds the same passes in the same order, then the grade", async () => {
    made.length = 0;
    await buildPost(...args, { bloom: true, dof: true });
    const plain = [...made];
    made.length = 0;
    await buildGradedPost(...args, { bloom: true, dof: true,
      dither: true });
    const graded = [...made];
    expect(plain).toEqual(["Composer", "Render", "Dof", "Bloom", "Output"]);
    expect(graded.slice(0, plain.length)).toEqual(plain);
    expect(graded.slice(plain.length)).toEqual(["Grade"]);
  });
});
