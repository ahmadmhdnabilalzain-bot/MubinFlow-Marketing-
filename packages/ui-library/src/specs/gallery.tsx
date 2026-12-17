import { MarketingBeforeAfter, MarketingGalleryGrid }
  from "../components/gallery";
import { MarketingModal } from "../components/overlay";
import { FOCUS, MOTION_STILL, TARGETS } from "./common";
import type { MarketingSpec } from "../spec";

export const GALLERY_SPECS: MarketingSpec[] = [
  { id: "gallery-grid", name: "MarketingGalleryGrid", family: "gallery",
    summary: "Thumbnails that open larger in a dialog.",
    props: ["title*|string|Section heading.",
      "items*|MarketingPicture[]|id, label, seed, caption."],
    parts: ["List|ul|list of buttons|class=\"mf-gallery\"",
      "Thumbnail|button|button, opens a dialog|aria-haspopup=\"dialog\"",
      "Dialog|dialog|modal dialog named by its title|<dialog"],
    keyboard: ["Tab reaches each thumbnail; Enter opens it.",
      "In the dialog, focus stays inside; Escape closes and focus "
      + "returns to the thumbnail.", TARGETS],
    screenReader: ["Each picture has alt text; the button adds "
      + "View larger.", "The dialog is named by the picture's label."],
    motion: "The dialog fades in over 150ms; with reduced motion it "
      + "just appears.",
    sample: (s) => <MarketingGalleryGrid title={s.titles.gallery}
      items={s.pictures} /> },
  { id: "before-after", name: "MarketingBeforeAfter", family: "gallery",
    summary: "Wipe between two pictures with a slider.",
    props: ["title*|string|Section heading.",
      "beforeSeed*|number|Seed of the first picture.",
      "afterSeed*|number|Seed of the second picture.",
      "beforeLabel*|string|Alt text of the first.",
      "afterLabel*|string|Alt text of the second."],
    parts: ["Slider|input type=range|slider named Compare|type=\"range\"",
      "Pictures|svg|images with alt text|role=\"img\""],
    keyboard: ["Tab reaches the slider; Left and Right arrows move it "
      + "by one, Home and End to the ends.", FOCUS],
    screenReader: ["The slider has a name and a value text.",
      "Both pictures are described, so nothing is lost if the "
      + "slider cannot be used."],
    motion: MOTION_STILL,
    sample: (s) => <MarketingBeforeAfter title={s.titles.before}
      beforeSeed={91} afterSeed={92} beforeLabel={s.ui.before}
      afterLabel={s.ui.after} /> },
  { id: "modal", name: "MarketingModal", family: "overlay",
    summary: "A button that opens a modal dialog.",
    props: ["triggerLabel*|string|Text of the button.",
      "title*|string|Dialog title.", "children*|ReactNode|Dialog body.",
      "triggerVariant|primary or secondary|Look of the button."],
    parts: ["Button|button|button with a popup|aria-haspopup=\"dialog\"",
      "Dialog|dialog|modal dialog named by its title|<dialog",
      "Close|button|button named Close|class=\"mf-icon-btn\""],
    keyboard: ["Enter opens it; focus moves inside and is held there.",
      "Escape or Close shuts it; focus returns to the button.", TARGETS],
    screenReader: ["Built on the browser's own dialog: the page behind "
      + "is inert.", "Named by its title."],
    motion: "Fades in over 150ms; instant with reduced motion.",
    sample: (s) => <MarketingModal triggerLabel={s.ui.modalOpen}
      title={s.ui.modalTitle}><p>{s.ui.modalText}</p></MarketingModal> },
];
