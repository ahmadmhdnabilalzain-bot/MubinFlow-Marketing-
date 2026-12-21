// Descriptors for the fx effects of the order maker, part two: paper,
// site utilities, text and the camera. See catalogue-a.ts.
import { bool, num, obj, pick, str, type WebBlockDescriptor }
  from "../web-blocks";

const PKG = "@payroll/marketing-site-runtime";
// Arabic joins the list when the gate has attested its words (4me).
const LANG = pick("en", ["en"], "Language of the built-in words");
const GL = "Needs WebGL; none, a data saver or reduced motion keeps the " +
  "plain text.";

export const FX_B: WebBlockDescriptor[] = [
  { id: "lanyard", package: PKG, family: "interact", kind: "mount",
    mount: "mountLanyard",
    what: "A name badge hanging on a rope; the visitor can grab it, " +
      "throw it and watch it swing to rest. The first three lines of " +
      "the mount are its name, role and company.",
    props: obj({
      links: num(6, 3, 10, "Joints in the rope", "integer"),
      length: num(1.2, 0.6, 2, "Rope length in metres"),
    }),
    budget: { gzipBytes: 9000, frameMs: 16 },
    reducedMotion: "One posed badge on its rope; nothing moves.",
    rtl: { supported: true, how: "The badge hangs centred; its words " +
      "follow the page direction." },
    fallback: "The three lines as plain text.",
    needs: ["none"] },
  { id: "path-scrub", package: PKG, family: "scroll", kind: "mount",
    mount: "mountPathScrub",
    what: "A line drawn down the page, through the mount's children " +
      "taken as milestones, as the visitor scrolls, with a marker " +
      "carried along it.",
    props: obj({
      colour: str("#b8892e", "Colour of the line",
        { pattern: "^#[0-9a-fA-F]{6}$", minLength: 7, maxLength: 7 }),
      weight: num(2, 1, 4, "Line width in px"),
    }),
    budget: { gzipBytes: 4000, frameMs: 16 },
    reducedMotion: "The whole line is drawn and the marker rests at " +
      "the end.",
    rtl: { supported: true, how: "The line starts on the right and " +
      "mirrors." },
    fallback: "The children as a plain list.",
    needs: ["none"] },
  { id: "paper-fx", package: PKG, family: "interact", kind: "mount",
    mount: "mountFlip",
    what: "A card that flips between two faces, a card with a " +
      "perforated stub that tears off, or a sticker whose corner peels.",
    props: obj({
      mode: pick("flip", ["flip", "tear", "corner"],
        "Flip, tear or a peeling corner"),
      ms: num(600, 200, 1500, "Flip time in ms", "integer"),
      perspective: num(1200, 400, 2400, "Flip depth in px", "integer"),
      perforation: num(0.25, 0.1, 0.5, "Tear: stub share of the width"),
      seed: num(7, 1, 99, "Tear: shape of the torn edge", "integer"),
      flap: str("#e4e7eb", "Peel: colour of the sticker's back",
        { pattern: "^#[0-9a-fA-F]{6}$", maxLength: 7 }),
    }),
    budget: { gzipBytes: 3500 },
    reducedMotion: "The faces swap at once; the stub is removed at once; " +
      "the sticker lies flat.",
    rtl: { supported: true, how: "The flip and the tear start from the end." },
    fallback: "Both faces one under the other, in plain text.",
    needs: ["none"] },
  { id: "site-utils", package: PKG, family: "utility", kind: "mount",
    mount: "mountProgress",
    what: "A small page utility on the mount: a reading progress bar, " +
      "a header that hides on scroll down, a share button, squircle " +
      "corners or single-key shortcuts that move down, up and to search.",
    props: obj({
      mode: pick("progress",
        ["progress", "hide", "share", "squircle", "keys"],
        "Which utility"),
      colour: str("currentColor", "Progress bar colour",
        { pattern: "^(currentColor|#[0-9a-fA-F]{6})$", maxLength: 12 }),
      height: num(3, 1, 8, "Progress bar height in px", "integer"),
      radius: num(28, 4, 80, "Squircle corner in px", "integer"),
    }),
    budget: { gzipBytes: 2500 },
    reducedMotion: "The header does not slide; the bar still tracks.",
    rtl: { supported: true, how: "The bar grows from the end edge." },
    fallback: "The mount's own words, shown as written.",
    needs: ["none"] },
  { id: "text-cycle", package: PKG, family: "text", kind: "mount",
    mount: "mountTextCycle",
    what: "The mount's own words settle from scrambled letters into " +
      "the real text, once.",
    props: obj({
      duration: num(900, 300, 4000, "Time to settle in ms", "integer"),
      order: pick("start", ["start", "random"], "Settle order"),
    }),
    budget: { gzipBytes: 2800 },
    reducedMotion: "The words show at once, unscrambled.",
    rtl: { supported: true, how: "Letters settle in reading order." },
    fallback: "The mount's own words.",
    needs: ["none"] },
  { id: "text-gl", package: PKG, family: "text", kind: "mount",
    mount: "mountTextGl",
    what: "The mount's own words drawn through a shader: a warp under " +
      "the pointer, an ASCII rendering or points that gather.",
    props: obj({
      mode: pick("warp", ["warp", "ascii", "assemble"], "Which effect"),
      cell: num(8, 4, 24, "ASCII cell in px", "integer"),
      maxPoints: num(3000, 500, 6000, "Most points that gather",
        "integer"),
    }),
    budget: { gzipBytes: 5000, frameMs: 16 },
    reducedMotion: "The plain text shows.",
    rtl: { supported: true, how: "The text keeps the page direction." },
    fallback: "The mount's own words, still selectable. " + GL,
    needs: ["none"] },
  { id: "text-glyph", package: PKG, family: "text", kind: "mount",
    mount: "mountTextGlyph",
    what: "The mount's own words either jitter as two faint ghost " +
      "copies a few times and settle, or wipe on as a hairline outline " +
      "and then fill. No colour split, no gradient.",
    props: obj({
      mode: pick("split", ["split", "outline"], "Which effect"),
      seconds: num(1, 0.4, 3, "Time of one pass in s"),
      shift: num(3, 1, 6, "Split jitter in px", "integer"),
    }),
    budget: { gzipBytes: 2500 },
    reducedMotion: "The words show at once, filled; no ghost is made.",
    rtl: { supported: true, how: "The outline wipes in from the end " +
      "edge; Arabic keeps the plain words." },
    fallback: "The mount's own words.",
    needs: ["none"] },
  { id: "text-marks", package: PKG, family: "text", kind: "mount",
    mount: "markPhrase",
    what: "Marks phrases of the mount's own text as the page scrolls " +
      "in, or moves a focus from word to word.",
    props: obj({
      mode: pick("mark", ["mark", "focus"], "Mark phrases or focus words"),
      kind: pick("highlight", ["highlight", "underline", "strike"],
        "Mark style"),
      duration: num(700, 200, 2000, "Mark sweep in ms", "integer"),
      interval: num(1400, 400, 4000, "Focus: ms on each word", "integer"),
      blur: num(3, 0, 8, "Focus: blur of the other words in px"),
    }),
    budget: { gzipBytes: 3500 },
    reducedMotion: "Marks show at once; the focus rests on the first word.",
    rtl: { supported: true, how: "Marks follow each line from its start." },
    fallback: "The text with its <em> phrases.",
    needs: ["none"] },
  { id: "text-swap", package: PKG, family: "text", kind: "mount",
    mount: "mountRotator",
    what: "Phrases of the mount's own list take turns: each flips in " +
      "place, or a split-flap board changes them letter by letter.",
    props: obj({
      mode: pick("rotate", ["rotate", "flap"], "Flip or flap board"),
      dwell: num(2400, 1200, 8000, "Time on each phrase in ms", "integer"),
      cols: num(12, 2, 24, "Flap: columns of the board", "integer"),
    }),
    budget: { gzipBytes: 3500 },
    reducedMotion: "The first phrase shows; no swapping.",
    rtl: { supported: true, how: "The flip turns the other way in dir=rtl." },
    fallback: "The phrases as a plain list.",
    needs: ["none"] },
  { id: "live-cursors", package: PKG, family: "interact", kind: "mount",
    mount: "mountLiveCursors",
    what: "Visitors on the same page see each other's pointers as small " +
      "rings that glide; no names, no storage, off until the order " +
      "turns it on and the site's own host runs the relay.",
    props: obj({
      on: bool(false, "Off by default; true turns the cursors on"),
      relay: str("/mf-presence", "Path of the relay on the site's own " +
        "host", { pattern: "^/[a-z0-9/_-]{1,40}$", minLength: 2,
        maxLength: 41 }),
      max: num(8, 1, 12, "Most other cursors drawn at once", "integer"),
      lang: LANG,
    }),
    budget: { gzipBytes: 3000, frameMs: 4 },
    reducedMotion: "Off: no ring is drawn, nothing is sent or heard.",
    rtl: { supported: true, how: "Positions are shares of the box and " +
      "mirror with dir; the button sits at the end edge." },
    fallback: "The mount's own content, with no rings and no button.",
    needs: ["none"] },
  { id: "webcam-grid", package: PKG, family: "camera", kind: "mount",
    mount: "mountWebcamGrid",
    what: "The visitor's camera drawn as a grid of squares, started " +
      "only by their own press of a button; no frame is kept or sent.",
    props: obj({ lang: LANG }),
    budget: { gzipBytes: 4500, frameMs: 16 },
    reducedMotion: "One picture is taken, then the camera stops.",
    rtl: { supported: true, how: "Built-in words are English until gated." },
    fallback: "The mount's own caption and a still picture.",
    needs: ["none"] },
];
