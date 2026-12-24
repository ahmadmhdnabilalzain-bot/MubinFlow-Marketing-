import { transform } from "esbuild";
import { compile } from "svelte/compiler";
import { describe, expect, it } from "vitest";
import { DUNE_SCENE, EMBED_TARGETS, RUNTIME_SOURCE, embedTarget,
  validateScene, type EmbedScene } from "../src/index";

const code = (t: Parameters<typeof embedTarget>[0], o = {}) =>
  embedTarget(t, DUNE_SCENE, o).files[0]!.code;
const script = (html: string) =>
  /<script>([\s\S]*)<\/script>/.exec(html)![1]!;

describe("every target", () => {
  it("builds and holds the runtime and the scene", () => {
    for (const t of EMBED_TARGETS) {
      const o = embedTarget(t, DUNE_SCENE);
      expect(o.files.length).toBeGreaterThan(0);
      const all = o.files.map((f) => f.code).join("\n");
      expect(all, t).toContain("u_a");
      if (t !== "json") expect(all, t).toContain("function mfEmbed(");
    }
  });
  it("parses as code", async () => {
    for (const t of ["react", "next", "framer"] as const) {
      await transform(code(t), { loader: "tsx" });
    }
    await transform(code("vue"), { loader: "ts" });
    for (const t of ["html", "webflow"] as const) {
      expect(() => new Function(script(code(t))), t).not.toThrow();
    }
    expect(() => new Function(script(embedTarget("json", DUNE_SCENE)
      .files[1]!.code))).not.toThrow();
    expect(() => compile(code("svelte"), { filename: "a.svelte" }))
      .not.toThrow();
  });
  it("refuses an unknown target", () => {
    expect(() => embedTarget("angular" as never, DUNE_SCENE))
      .toThrow(/unknown target/);
  });
});

describe("the plain script embed", () => {
  const h = code("html", { scale: 0.5, dpi: 2, fps: 30, lazyLoad: false });
  it("carries scale, dpi, fps, lazyLoad and production", () => {
    expect(h).toContain('"scale":0.5');
    expect(h).toContain('"dpi":2');
    expect(h).toContain('"fps":30');
    expect(h).toContain('"lazyLoad":false');
    expect(h).toContain('"production":true');
  });
  it("loads lazily by default, with an observer", () => {
    expect(code("html")).toContain('"lazyLoad":true');
    expect(RUNTIME_SOURCE).toContain("IntersectionObserver");
  });
  it("keeps a still for reduced motion and pauses when hidden", () => {
    expect(RUNTIME_SOURCE).toContain("prefers-reduced-motion");
    expect(RUNTIME_SOURCE).toContain("document.hidden");
  });
  it("cannot be closed early by a shader containing a script tag", () => {
    const evil: EmbedScene = { ...DUNE_SCENE,
      fs: `${DUNE_SCENE.fs}\n// </script><script>alert(1)</script>` };
    for (const t of ["html", "webflow", "json"] as const) {
      const out = embedTarget(t, evil).files.map((f) => f.code).join("");
      expect(out, t).not.toContain("</script><script>alert");
      expect(out.match(/<\/script>/g)?.length ?? 0, t)
        .toBe(t === "json" ? 1 : 1);
    }
  });
});

describe("the Vue wrapper", () => {
  const v = code("vue");
  it("is a component with the five options as props", () => {
    expect(v).toContain('from "vue"');
    expect(v).toContain("defineComponent");
    for (const p of ["scale", "dpi", "fps", "lazyLoad", "production"]) {
      expect(v).toContain(p);
    }
  });
  it("leaves absent props undefined, so the defaults apply", () => {
    expect(v).toContain("default: undefined");
  });
  it("mounts on mount and stops on unmount", () => {
    expect(v).toContain("onMounted");
    expect(v).toContain("onBeforeUnmount");
    expect(embedTarget("vue", DUNE_SCENE).files[0]!.file)
      .toBe("DuneWave.ts");
  });
});

describe("the React, Next and Svelte wrappers", () => {
  it("React cleans up and takes the options", () => {
    const r = code("react");
    expect(r).toContain("useEffect");
    expect(r).toContain("export function DuneWave");
    expect(r).not.toContain('"use client"');
  });
  it("Next is a client component with the directive first", () => {
    const n = code("next");
    expect(n.split("\n")[1]).toBe('"use client";');
  });
  it("Svelte compiles and takes the options as props", () => {
    const s = code("svelte");
    expect(s).toContain("export let lazyLoad");
    expect(compile(s, { filename: "DuneWave.svelte" }).js.code)
      .toContain("mfEmbed");
  });
});

describe("the Webflow and Framer code embeds", () => {
  it("Webflow: options are data attributes, one script, many boxes", () => {
    const w = code("webflow", { fps: 30, lazyLoad: false });
    expect(w).toContain('data-mf-embed="dune-wave"');
    expect(w).toContain('data-fps="30"');
    expect(w).toContain('data-lazy-load="false"');
    expect(w).toContain("querySelectorAll");
    expect(w).toContain("(function () {");
    expect(embedTarget("webflow", DUNE_SCENE).files[0]!.file)
      .toBe("dune-wave.webflow.html");
  });
  it("Framer: a default export with property controls", () => {
    const f = code("framer", { scale: 0.5 });
    expect(f).toContain('from "framer"');
    expect(f).toContain("addPropertyControls(DuneWave");
    expect(f).toContain("export default function DuneWave");
    expect(f).toContain("ControlType.Boolean");
    expect(f).toMatch(/scale: 0\.5/);
  });
});

describe("the self-host scene file", () => {
  it("is valid JSON beside a loader that fetches it", () => {
    const o = embedTarget("json", DUNE_SCENE);
    const j = JSON.parse(o.files[0]!.code);
    expect(j.u.u_a).toHaveLength(3);
    expect(j.fs).toBe(DUNE_SCENE.fs);
    expect(o.files[1]!.code).toContain("/dune-wave.scene.json");
  });
});

describe("scene checks", () => {
  const bad = (p: Partial<EmbedScene>) => () =>
    validateScene({ ...DUNE_SCENE, ...p });
  it("refuses what would break the page", () => {
    expect(bad({ fs: "void main(){}" })).toThrow(/version/);
    expect(bad({ fallback: 'red;"><script>' })).toThrow(/fallback/);
    expect(bad({ u: { u_res: [1] } })).toThrow(/not allowed/);
    expect(bad({ u: { bad: [1] } })).toThrow(/not allowed/);
    expect(bad({ u: { u_k: [] } })).toThrow(/one to four/);
    expect(bad({ u: { u_k: [NaN] } })).toThrow(/finite/);
    expect(bad({ loop: 0 })).toThrow(/loop/);
  });
  it("accepts the sample scene", () => {
    expect(bad({})).not.toThrow();
  });
});
