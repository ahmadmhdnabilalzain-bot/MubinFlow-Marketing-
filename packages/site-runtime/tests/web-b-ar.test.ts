import { describe, expect, it } from "vitest";
import {
  claimsAr, formFor, planAr, sceneViewerUrl, viewerAttrs, words,
  type ArEnv, type ViewerSpec,
} from "../src/web-b/ar/button";
import type { Env } from "../src/capabilities";
import { clientLine, filedArabic } from "../../../org/client-arabic/lines";

const NONE: ArEnv = { ios: false, android: false, quickLook: false,
  webxr: false };
const IPHONE: ArEnv = { ...NONE, ios: true, quickLook: true };
const ANDROID: ArEnv = { ...NONE, android: true };
const DESK: Env = { reducedMotion: false, coarsePointer: false,
  saveData: false, webgl: true, lowMemory: false, width: 1280, dpr: 1 };
const spec = (e: ArEnv, more: Partial<ViewerSpec> = {}): ViewerSpec => ({
  src: "/models/sofa.glb", poster: "/models/sofa.webp",
  alt: "Three-seat sofa, 2.1 m wide", form: "full", plan: planAr(e), ...more,
});

describe("which AR paths a device has", () => {
  it("gives an iPhone Quick Look only where Safari supports it", () => {
    expect(planAr(IPHONE).modes).toEqual(["quick-look"]);
    expect(planAr({ ...IPHONE, webxr: true }).modes).toEqual(["quick-look"]);
    const off = planAr({ ...IPHONE, quickLook: false });
    expect(off.modes).toEqual([]);
    expect(off.button).toBe(false);
  });
  it("gives Android Scene Viewer, with WebXR first when present", () => {
    expect(planAr(ANDROID).modes).toEqual(["scene-viewer"]);
    expect(planAr({ ...ANDROID, webxr: true }).modes).toEqual(
      ["webxr", "scene-viewer"]);
  });
  it("gives a desktop with no AR session no mode and no button", () => {
    const p = planAr(NONE);
    expect(p.modes).toEqual([]);
    expect(p.button).toBe(false);
    expect(planAr({ ...NONE, quickLook: true }).modes).toEqual([]);
  });
  it("lets a WebXR headset browser use WebXR alone", () => {
    expect(planAr({ ...NONE, webxr: true }).modes).toEqual(["webxr"]);
  });
});

describe("the attributes of the viewer element", () => {
  it("always carries the poster, the model and the alt text", () => {
    for (const e of [NONE, IPHONE, ANDROID]) {
      const a = viewerAttrs(spec(e));
      expect(a["poster"]).toBe("/models/sofa.webp");
      expect(a["src"]).toBe("/models/sofa.glb");
      expect(a["alt"]).toMatch(/sofa/);
      expect(a["loading"]).toBe("lazy");
    }
  });
  it("leaves every AR attribute out where no mode exists", () => {
    const a = viewerAttrs(spec(NONE, { iosSrc: "/models/sofa.usdz" }));
    for (const k of ["ar", "ar-modes", "ar-scale", "ar-placement",
      "ios-src"]) expect(k in a).toBe(false);
  });
  it("names Quick Look and the USDZ file on an iPhone", () => {
    const a = viewerAttrs(spec(IPHONE, { iosSrc: "/models/sofa.usdz" }));
    expect(a["ar"]).toBe("");
    expect(a["ar-modes"]).toBe("quick-look");
    expect(a["ios-src"]).toBe("/models/sofa.usdz");
  });
  it("lists the Android paths in order, at true size by default", () => {
    const a = viewerAttrs(spec({ ...ANDROID, webxr: true }));
    expect(a["ar-modes"]).toBe("webxr scene-viewer");
    expect(a["ar-scale"]).toBe("fixed");
    expect(a["ar-placement"]).toBe("floor");
    const w = viewerAttrs(spec(ANDROID, { scale: "auto",
      placement: "wall" }));
    expect([w["ar-scale"], w["ar-placement"]]).toEqual(["auto", "wall"]);
  });
  it("turns the model on a desktop and holds it still on a phone", () => {
    expect("auto-rotate" in viewerAttrs(spec(NONE))).toBe(true);
    const p = viewerAttrs(spec(NONE, { form: "phone" }));
    expect("auto-rotate" in p).toBe(false);
    expect(p["interaction-prompt"]).toBe("none");
  });
});

describe("words in English and Arabic, and no claim without AR", () => {
  it("has the four lines in both languages, Arabic in Arabic script", () => {
    for (const l of ["en", "ar"] as const) {
      const w = words(l);
      for (const t of [w.button, w.hint, w.loading, w.failed])
        expect(t.length).toBeGreaterThan(3);
    }
    expect(words("ar").button)
      .toBe(clientLine("site-words.ar-button").ar);
    expect(filedArabic("site-words.ar-button")).toMatch(/[\u0600-\u06FF]/);
    // until the gate passes the group, the Arabic place holds the English
    expect(words("en").button).not.toBe(filedArabic("site-words.ar-button"));
  });
  it("speaks of AR only on the button", () => {
    for (const l of ["en", "ar"] as const) {
      const w = words(l);
      expect(claimsAr(w.button)).toBe(true);
      for (const t of [w.hint, w.loading, w.failed])
        expect(claimsAr(t)).toBe(false);
    }
  });
});

describe("form and the native link", () => {
  it("is still for less motion, no WebGL or a data saver", () => {
    expect(formFor(DESK)).toBe("full");
    expect(formFor({ ...DESK, reducedMotion: true })).toBe("still");
    expect(formFor({ ...DESK, webgl: false })).toBe("still");
    expect(formFor({ ...DESK, saveData: true })).toBe("still");
    expect(formFor({ ...DESK, coarsePointer: true, width: 390 }))
      .toBe("phone");
  });
  it("builds the documented Scene Viewer link with an absolute file", () => {
    const u = sceneViewerUrl("/models/sofa.glb", "Sofa",
      "https://shop.example/sofa", "https://shop.example/");
    expect(u).toContain("intent://arvr.google.com/scene-viewer/1.0?file=" +
      encodeURIComponent("https://shop.example/models/sofa.glb"));
    expect(u).toContain("mode=ar_preferred");
    expect(u).toContain("S.browser_fallback_url=" +
      encodeURIComponent("https://shop.example/sofa"));
  });
});
