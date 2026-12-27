// The automated Arabic review of the post, by the reader panel on its
// own (recorded readers). The host does not call it; this shows what
// it would say of the words the client's post carries.
import { readPanel } from "@payroll/marketing-reader-panel";
import { recorded, pass, back, same } from
  "../../reader-panel/tests/kit";
import { NAME_EN, POST } from "./client";

export async function reviewArabic() {
  const session = recorded((who) => who === "back-translation"
    ? back([POST.hookEn, `${POST.bodyEn} ${POST.ctaEn}`])
    : who === "compare" ? same : pass);
  return readPanel({ lines: [POST.hookAr,
    `${POST.bodyAr} ${POST.ctaAr}`], audience: "Coffee drinkers in Dubai",
  channel: `Instagram caption of ${NAME_EN}`,
  intent: `${POST.hookEn} ${POST.bodyEn}` },
  { client: "house", session, model: "recorded-readers" });
}
