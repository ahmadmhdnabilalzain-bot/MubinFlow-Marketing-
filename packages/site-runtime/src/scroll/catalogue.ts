// Descriptors for the scroll blocks an order may place (parity-scroll-
// block): each works over the mount's own children, which are the
// page's real content and stay as they are without script.
import { bool, num, obj, pick, type WebBlockDescriptor } from "../web-blocks";

const PKG = "@payroll/marketing-site-runtime";
const STILL = "Nothing moves; the content shows as written.";

export const SCROLL_BLOCKS: WebBlockDescriptor[] = [
  { id: "clip-reveal", package: PKG, family: "scroll", kind: "mount",
    mount: "mountClipReveal",
    what: "Each child of the mount is uncovered by a clip as it scrolls " +
      "into view.",
    props: obj({
      kind: pick("up", ["up", "down", "start", "end", "circle"],
        "How the child is uncovered"),
      duration: num(800, 200, 2000, "Milliseconds", "integer"),
      stagger: num(80, 0, 300, "Milliseconds between children", "integer"),
    }),
    budget: { gzipBytes: 1500 },
    reducedMotion: "Every child is shown at once, uncovered.",
    rtl: { supported: true, how: "Start and end follow the page direction." },
    fallback: "The children, visible, in order.", needs: ["none"] },
  { id: "marquee", package: PKG, family: "scroll", kind: "mount",
    mount: "mountMarquee",
    what: "The mount's children run as a looping strip; it pauses on " +
      "hover and focus.",
    props: obj({
      speed: num(60, 10, 200, "Pixels a second", "integer"),
      reverse: bool(false, "Run against the reading direction"),
      gap: num(32, 0, 96, "Pixels between children", "integer"),
    }),
    budget: { gzipBytes: 1500 },
    reducedMotion: "The strip stops and scrolls by hand as a row.",
    rtl: { supported: true, how: "The strip runs the other way." },
    fallback: "The children as a wrapping row.", needs: ["none"] },
  { id: "scroll-hscroll", package: PKG, family: "scroll", kind: "mount",
    mount: "mountHScroll",
    what: "The mount's children sit in a track that slides sideways as " +
      "the page scrolls down.",
    props: obj({ gap: num(24, 0, 96, "Pixels between children",
      "integer") }),
    budget: { gzipBytes: 1500 },
    reducedMotion: "A native swipe row with snap points; also on phones.",
    rtl: { supported: true, how: "The track slides the other way." },
    fallback: "The children stacked, in order.", needs: ["none"] },
  { id: "scroll-pin", package: PKG, family: "scroll", kind: "mount",
    mount: "mountPin",
    what: "The mount pins to the screen while the page scrolls; with " +
      "steps its children appear one after another.",
    props: obj({
      length: num(3, 1.5, 6, "Screens of scroll the pin lasts"),
      steps: bool(false, "Show the children one at a time"),
    }),
    budget: { gzipBytes: 1500 },
    reducedMotion: STILL,
    rtl: { supported: true, how: "Nothing depends on direction." },
    fallback: "The children, visible, in order.", needs: ["none"] },
];
