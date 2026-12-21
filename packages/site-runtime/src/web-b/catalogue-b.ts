// Descriptors for the second half of the web-b blocks (R1).
import { bool, num, obj, pick, str, type WebBlockDescriptor }
  from "../web-blocks";

const PKG = "@payroll/marketing-site-runtime";
const LANG = pick("en", ["en", "ar"], "Language of the built-in words");
const GL = "Needs WebGL; no WebGL, data saver or low memory keeps the still.";
const HEX = "^#[0-9a-fA-F]{6}$";

export const WEB_B_B: WebBlockDescriptor[] = [
  { id: "loader-intro", package: PKG, family: "interact", kind: "mount",
    mount: "mountLoader",
    what: "An intro wait with real byte progress, a six second cap, a " +
      "skip button and nothing on a repeat visit.",
    props: obj({
      lang: LANG,
      capMs: num(6000, 500, 6000, "Longest wait in milliseconds",
        "integer"),
      arabicDigits: bool(false, "Show Arabic-Indic digits"),
    }),
    budget: { gzipBytes: 4000 },
    reducedMotion: "A plain percentage; no moving bar.",
    rtl: { supported: true, how: "Mirrors in Arabic, optional Arabic " +
      "digits." },
    fallback: "The page is in the HTML from the first byte; the strip " +
      "never hides it.",
    needs: ["none"] },
  { id: "msdf-text", package: PKG, family: "scene", kind: "mount",
    mount: "mountMsdfText",
    what: "Sharp text and numbers drawn inside a 3D scene from a " +
      "signed-distance atlas.",
    props: obj({
      text: str("Dubai", "The words to draw"),
      size: num(1, 0.05, 20, "Glyph size in scene units"),
      maxWidth: num(8, 0.5, 40, "Wrap width in scene units"),
      dir: pick("auto", ["auto", "ltr", "rtl"], "Text direction"),
      align: pick("start", ["start", "center", "end"], "Line alignment"),
      colour: str("#ffffff", "Text colour", { pattern: HEX }),
      font: str("", "A .ttf or .otf file of the order; empty is the " +
        "brand font"),
    }),
    budget: { gzipBytes: 5000, frameMs: 4 },
    reducedMotion: "The text is drawn still; it never moves on its own.",
    rtl: { supported: true, how: "Shaped by the supplied shaper; " +
      "direction auto, ltr or rtl." },
    fallback: "The same words as real HTML text next to the canvas.",
    needs: ["font"] },
  { id: "portal-scene", package: PKG, family: "scene", kind: "mount",
    mount: "mountPortal",
    what: "A stencil frame with one scene inside another, growing to " +
      "fill the view as the page scrolls.",
    props: obj({
      innerColour: str("#0b1020", "Fill under the inner scene",
        { pattern: HEX }),
      mode: pick("pin", ["pin", "pass"], "How scroll maps to progress"),
      width: num(0.4, 0.1, 1, "Resting width as a share of the view"),
      height: num(0.5, 0.1, 1, "Resting height as a share of the view"),
      radius: num(0.05, 0, 0.5, "Resting corner radius"),
    }),
    budget: { gzipBytes: 4500, frameMs: 16 },
    reducedMotion: "The frame rests at its final size; no growth.",
    rtl: { supported: true, how: "The resting frame sits at the inline " +
      "end." },
    fallback: "The poster <img> stays in the page. " + GL,
    needs: ["model"] },
  { id: "post-grade", package: PKG, family: "scene", kind: "mount",
    mount: "buildGradedPost",
    what: "Colour grade, dither, reflections, bloom and depth of field " +
      "as one post chain on a scene.",
    props: obj({
      lut: bool(true, "Colour look-up grade"),
      dither: pick("blue", ["blue", "ordered"], "Dither kind"),
      reflect: bool(false, "Floor reflections"),
      bloom: bool(true, "Bloom"),
      dof: bool(false, "Depth of field"),
    }),
    budget: { gzipBytes: 9000, frameMs: 16 },
    reducedMotion: "One graded frame; the chain does not animate.",
    rtl: { supported: true, how: "No text; the picture is direction " +
      "free." },
    fallback: "The ungraded canvas or poster <img>. " + GL,
    needs: ["model", "picture"] },
  { id: "screen-device", package: PKG, family: "media", kind: "mount",
    mount: "mountScreen",
    what: "A video on the screen of a 3D device, with a poster where " +
      "video or WebGL is missing.",
    props: obj({
      glbUrl: str("/models/phone.glb", "The device model"),
      screen: str("Screen", "Name of the screen mesh"),
      video: str("/media/screen.mp4", "The screen video"),
      videoPhone: str("/media/screen-s.mp4", "A lighter file for phones"),
      poster: str("/media/screen.png", "The still for the screen"),
      sway: num(0, 0, 1, "Radians the device turns either way"),
    }),
    budget: { gzipBytes: 4500, frameMs: 16 },
    reducedMotion: "The poster shows on the screen; the video is paused.",
    rtl: { supported: true, how: "No text; the device is symmetric." },
    fallback: "The poster <img> stays in the page. " + GL,
    needs: ["model", "video", "picture"] },
  { id: "shatter-shards", package: PKG, family: "scene", kind: "mount",
    mount: "mountShatter",
    what: "A model that bursts into shards as the page scrolls.",
    props: obj({
      glbUrl: str("/models/shards.glb", "A model with shard_N parts"),
      shards: num(24, 2, 96, "Shards asked for; a phone is capped",
        "integer"),
      mode: pick("pin", ["pin", "pass"], "How scroll maps to progress"),
    }),
    budget: { gzipBytes: 9000, frameMs: 16 },
    reducedMotion: "The model rests whole.",
    rtl: { supported: true, how: "No text; scroll runs top to bottom." },
    fallback: "The poster <img> stays in the page. " + GL,
    needs: ["model", "picture"] },
  { id: "strands-hair", package: PKG, family: "scene", kind: "mount",
    mount: "mountStrands",
    what: "Hair or fur strands on a dome or plane that sway with wind " +
      "and bend away from the pointer.",
    props: obj({
      count: num(2000, 50, 20000, "Strands", "integer"),
      points: num(8, 3, 16, "Points along a strand", "integer"),
      length: num(1, 0.1, 10, "Strand length in scene units"),
      width: num(0.01, 0.001, 0.1, "Strand width"),
      root: str("#3a2a20", "Colour at the root", { pattern: HEX }),
      tip: str("#c9a27a", "Colour at the tip", { pattern: HEX }),
      seed: num(1, 0, 99999, "Random seed", "integer"),
    }),
    budget: { gzipBytes: 9000, frameMs: 16 },
    reducedMotion: "One settled frame; the wind stops.",
    rtl: { supported: true, how: "No text; the picture is symmetric." },
    fallback: "The poster <img> stays in the page. " + GL,
    needs: ["none"] },
  { id: "ktx2-model", package: PKG, family: "scene", kind: "mount",
    mount: "loadModel",
    what: "Loads a glTF with compressed KTX2 textures and falls back to " +
      "a plain file where the GPU lacks the format. The page keeps the " +
      "Meshopt path only and bans unsafe-eval, so KTX2 textures fall " +
      "back to the plain copy.",
    props: obj({
      url: str("/models/product.glb", "The compressed model"),
      fallbackUrl: str("/models/product-plain.glb",
        "The same model with plain textures"),
    }),
    budget: { gzipBytes: 1000 },
    reducedMotion: "Loading only; it adds no motion.",
    rtl: { supported: true, how: "No text; nothing to mirror." },
    fallback: "The poster <img> stays until the model is drawn.",
    needs: ["model"] },
];
