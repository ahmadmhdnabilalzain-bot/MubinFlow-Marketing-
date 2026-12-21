// The form block's descriptor (W-WEB-FIX-SITE). The enquiry form of a
// built site carries no script of its own: the page runtime fills its
// hidden fields and follows the consent box.
import { pick, obj, type WebBlockDescriptor } from "../web-blocks";

const PKG = "@payroll/marketing-site-runtime";

export const WEB_B_FORM: WebBlockDescriptor[] = [
  { id: "site-form", package: PKG, family: "form", kind: "mount",
    mount: "siteForm",
    what: "Makes the enquiry <form> inside it work: the runtime adds " +
      "its submission id, open time and consent time. No script " +
      "on the page.",
    props: obj({
      lang: pick("en", ["en", "ar"], "Language of the form's words"),
    }),
    budget: { gzipBytes: 500 },
    reducedMotion: "It adds no motion.",
    rtl: { supported: true, how: "The form's own lang and dir apply." },
    fallback: "A real <form method=post> with labelled fields.",
    needs: ["none"] },
];
