// What to do with lines that are already there (an old site is the
// normal case). Button names are each maker's own where its page names
// them; where it does not, the step says so.
import { note, step } from "./hosting-common";
import type { DomainCompany, PackSection, PackStep } from "./hosting-types";

type Words = { en: string; ar: string };
const t = (en: string, ar: string): Words => ({ en, ar });
type Buttons = { open: Words; save: Words; del: Words };

const ONE = "One A line named @?";
const ONE_AR = "سطر A واحد باسم @؟";
const open = (en: string, ar: string): Words =>
  t(`${ONE} ${en}`, `${ONE_AR} ${ar}`);
const ROW = open("Open its row in the records list.",
  "افتح صفه من قائمة السجلات.");
const SAVE = t("Save your change with the button on the page.",
  "احفظ التغيير بالزر الموجود في الصفحة.");
const DEL = t("The delete button sits in each row.",
  "زر الحذف موجود في كل صف.");
const click = (b: string): Words =>
  open(`Click "${b}" on it.`, `اضغط «${b}» عليه.`);
const saveBy = (b: string): Words => t(`Click "${b}".`, `اضغط «${b}».`);

const BUTTONS: Record<DomainCompany, Buttons> = {
  cloudflare: { open: click("Edit"), save: saveBy("Save"), del: DEL },
  godaddy: { open: click("Edit"), save: saveBy("Save"), del: DEL },
  tasjeel: { open: ROW, save: saveBy("Save Changes"), del: DEL },
  aeserver: { open: ROW, save: saveBy("Save Changes"), del: DEL },
  hostinger: { open: open("Click the pencil icon on it.",
    "اضغط رمز القلم عليه."), save: SAVE,
  del: t("The trash icon deletes a line.", "رمز سلة المهملات يحذف السطر.") },
  etisalat: { open: click("EDIT"), save: SAVE,
    del: t("The button for that is \"DELETE\".", "زر الحذف هو «DELETE».") },
  du: { open: ROW, save: SAVE, del: DEL },
  other: { open: ROW, save: SAVE, del: DEL },
};

const s = (id: string, w: Words): PackStep => step(id, w.en, w.ar);
const TITLE = t("Lines already there? Change them",
  "أسطر موجودة من قبل؟ عدّلها");

export function existing(id: DomainCompany): PackSection {
  const b = BUTTONS[id];
  return { id: `existing-${id}`, sources: [], title: TITLE, steps: [
    note("how", "An old website leaves old lines. Tick what you did.",
      "الموقع القديم يترك أسطرًا قديمة. علّم ما فعلته."),
    step("one", "Find the lines named @ and www.",
      "ابحث عن الأسطر المسماة @ وwww."),
    s("open", b.open),
    step("value", "Change its value to {ip}.", "غيّر قيمته إلى {ip}."),
    s("save", b.save),
    step("several", "Several A lines named @? Keep one, with value {ip}.",
      "عدة أسطر A باسم @؟ أبقِ واحدًا بالقيمة {ip}."),
    step("others", "Delete every other A line named @.",
      "احذف كل سطر A آخر باسم @."),
    { ...s("del", b.del), note: true },
    step("www", "A www CNAME line? Change its value to {domain}.",
      "سطر CNAME باسم www؟ غيّر قيمته إلى {domain}."),
    step("wwwA", "A www A line? Delete it, then add the CNAME.",
      "سطر A باسم www؟ احذفه ثم أضف CNAME."),
    step("aaaa", "An AAAA line named @ or www? Delete it.",
      "سطر AAAA باسم @ أو www؟ احذفه."),
    s("save2", b.save),
    note("none", "No line for @ or www? Add it in the next part.",
      "لا سطر لـ @ أو www؟ أضفه في القسم التالي."),
  ] };
}

/** Cloudflare Pages adds its own lines, so the old ones only go. */
export const EXISTING_PAGES: PackSection = {
  id: "existing-pages", sources: [], title: TITLE, steps: [
    step("a", "An A or AAAA line named @? Delete it.",
      "سطر A أو AAAA باسم @؟ احذفه."),
    step("www", "Any line named www? Delete it.",
      "أي سطر باسم www؟ احذفه."),
    note("new", "Cloudflare adds the new lines in the next part.",
      "تضيف Cloudflare الأسطر الجديدة في القسم التالي."),
  ] };

export const OPEN_PAGES: PackSection = {
  id: "open-pages", sources: ["https://developers.cloudflare.com/dns/"
    + "manage-dns-records/how-to/create-dns-records/"],
  title: t("Open your domain's records", "افتح سجلات نطاقك"), steps: [
    step("site", "In Cloudflare, click your domain {domain}.",
      "في Cloudflare، اضغط على نطاقك {domain}."),
    step("dns", "Open \"DNS\", then \"Records\".",
      "افتح «DNS» ثم «Records»."),
  ] };
