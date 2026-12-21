// The web block this package lists for the catalogue (R1): the long
// scroll story with a media slot for every feature.
import type { WebBlockDescriptor }
  from "../../site-runtime/src/web-blocks";

export const WEB_BLOCKS: WebBlockDescriptor[] = [
  { id: "feature-story", package: "@payroll/marketing-scroll-kit",
    family: "scroll", kind: "markup", mount: "featureStoryHtml",
    what: "A long scroll of features, each with its own picture beside "
      + "its words; two to eight features, every picture a file of the "
      + "order.",
    props: { type: "object", additionalProperties: false, properties: {
      reveal: { type: "string", default: "scroll",
        enum: ["scroll", "none"],
        description: "Whether each feature fades in as it is reached" } } },
    budget: { gzipBytes: 900 },
    reducedMotion: "Every feature shows at once, in place, no fade.",
    rtl: { supported: true, how: "Sides swap and spacing is logical, so "
      + "the media sits on the other edge." },
    fallback: "The sections as plain HTML: a heading, words and a "
      + "picture each, in order.",
    needs: ["picture"] },
];
