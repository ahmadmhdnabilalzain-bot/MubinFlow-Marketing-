// Descriptors for the scroll blocks an order may place (parity-scroll-
// block): each works over the mount's own children, which are the
// page's real content and stay as they are without script.
import { bool, obj, pick, type WebBlockDescriptor } from "../web-blocks";

const PKG = "@payroll/marketing-site-runtime";
const STILL = "Nothing moves; the content shows as written.";

export const SCROLL_BLOCKS: WebBlockDescriptor[] = [
  { id: "clip-reveal", package: PKG, family: "scroll", kind: "mount",
    mount: "mountClipReveal",
    what: "Clip reveal.",
    props: obj({
      kind: pick("up", ["up", "start", "circle"],
        "How the child is uncovered"),
    }),
    budget: { gzipBytes: 1500 },
    reducedMotion: "Every child is shown at once, uncovered.",
    rtl: { supported: true, how: "Start and end follow the page direction." },
    fallback: "The children, visible, in order.", needs: ["none"] },
  { id: "marquee", package: PKG, family: "scroll", kind: "mount",
    mount: "mountMarquee",
    what: "Looping strip.",
    props: obj({
    }),
    budget: { gzipBytes: 1500 },
    reducedMotion: "The strip stops and scrolls by hand as a row.",
    rtl: { supported: true, how: "The strip runs the other way." },
    fallback: "The children as a wrapping row.", needs: ["none"] },
  { id: "scroll-hscroll", package: PKG, family: "scroll", kind: "mount",
    mount: "mountHScroll",
    what: "Sideways track.",
    props: obj({}),
    budget: { gzipBytes: 1500 },
    reducedMotion: "A native swipe row with snap points; also on phones.",
    rtl: { supported: true, how: "The track slides the other way." },
    fallback: "The children stacked, in order.", needs: ["none"] },
  { id: "scroll-pin", package: PKG, family: "scroll", kind: "mount",
    mount: "mountPin",
    what: "Pinned section.",
    props: obj({
      steps: bool(false, "Show the children one at a time"),
    }),
    budget: { gzipBytes: 1500 },
    reducedMotion: STILL,
    rtl: { supported: true, how: "Nothing depends on direction." },
    fallback: "The children, visible, in order.", needs: ["none"] },
];
