// The public pages the DOOH figures were read from, each with the
// day it was read. A figure that names none of these says "confirm
// with the operator". The operator's own sheet beats every figure.
import type { DoohSource } from "./dooh-types";

const D = "2026-12-10";

export const DOOH_SOURCES: Record<string, DoohSource> = {
  "px-one-sheet": { readOn: D, publisher: "Place Exchange",
    title: "DOOH Creative Specs Overview",
    url: "https://www.placeexchange.com/assets/marketing/"
      + "Spec_Best_Practices_One_Sheet.pdf" },
  "iab-primer": { readOn: D, publisher: "IAB",
    title: "Digital Out of Home: A Primer, Section 4",
    url: "https://www.iab.com/wp-content/uploads/2019/03/"
      + "DOOHSection4.pdf" },
  "broadsign-specs": { readOn: D, publisher: "Broadsign",
    title: "DOOH specs guide for media buyers and planners",
    url: "https://broadsign.com/blog/dooh-specs-guide-what-media-"
      + "buyers-and-planners-need-to-know-before-launching-a-campaign/" },
  "lamar-letters": { readOn: D, publisher: "Lamar (via Oregon DOT)",
    title: "Creative tips and letter height guide",
    url: "https://oregon.gov/odot/Get-Involved/Documents/"
      + "Billboard-Design-Tips.pdf" },
  "uae-reseller": { readOn: D, publisher: "Media.co.uk (reseller)",
    title: "How OOH advertising works in the UAE",
    url: "https://www.media.co.uk/pages/how-ooh-works-in-uae" },
};
