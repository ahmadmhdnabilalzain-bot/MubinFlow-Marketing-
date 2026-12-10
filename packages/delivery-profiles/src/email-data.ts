// Email: size and picture rules. No mail client publishes a page on
// these that was read; the clipping size is third-party (source
// "gmail-clip", read 2026-12-10), the rest is the product's choice.
// Confirm with the platform before relying on any row.
import { np, own, tp } from "./market-facts";
import { xrow, type ExtraProfile } from "./market-core";

const CONFIRM = "confirm with the platform";

export const EMAIL_BODY = xrow({
  id: "email.html-body", platform: "email", placement: "html-body",
  kind: "document", use: "document", paid: false, formats: ["html"],
  fileBytes: { max: 102 * 1024 }, widthPx: { max: 640, deliver: 600 },
  notes: ["Gmail is reported to clip a message over about 102 KB and "
    + "hide the rest behind a link; the report is not Google's page: "
    + CONFIRM + "."],
  facts: { formats: np("HTML is the body of a message"),
    fileBytes: tp("gmail-clip", "third-party report; " + CONFIRM),
    "widthPx.max": own("640 px is the widest common body; " + CONFIRM),
    "widthPx.deliver": own("600 px is the common body width") },
});

export const EMAIL_IMAGE = xrow({
  id: "email.image", platform: "email", placement: "inline-image",
  kind: "image", use: "feed", paid: false, formats: ["jpg", "png", "gif"],
  fileBytes: { max: 1_000_000 }, widthPx: { max: 1280, deliver: 1200 },
  image: { srgb: true },
  notes: ["1,200 px is twice the 600 px body, for sharp screens. "
    + "WebP and SVG are left out because support is uneven: "
    + CONFIRM + ". Write alt text for every picture; a client that "
    + "blocks pictures shows it."],
  facts: { formats: own("JPEG, PNG and GIF show in every common "
    + "client; " + CONFIRM),
  fileBytes: own("1 MB per picture keeps the message light; "
    + CONFIRM),
  "widthPx.max": own("twice the body width, a little over"),
  "widthPx.deliver": own("twice the 600 px body"),
  "image.srgb": own("sRGB is what a mail client assumes") },
});

export const EMAIL_PROFILES: ExtraProfile[] = [EMAIL_BODY, EMAIL_IMAGE];
