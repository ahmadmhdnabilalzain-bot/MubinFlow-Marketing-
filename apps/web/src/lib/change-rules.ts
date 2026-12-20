// What a request for a change is, before it costs a round (LEDGER 4rk,
// 4rl, 4qy): a change of concept is refused once the pick is locked; a
// request for another service goes to that service's own chat; a fact
// of the client's own (phone, address, names, prices, hours) is put
// right at once and never uses a round. Words, not a model, decide:
// a request that none of these catches goes on as an ordinary change.
export type ChangeKind = "concept" | "service" | "fact" | "ordinary";

/** Where each other service's own chat is (a placeholder until the
 * service-link map exists). */
export const SERVICE_IDS = ["website", "logo", "social-content",
  "seo-geo", "social-campaigns"] as const;
export type ServiceId = (typeof SERVICE_IDS)[number];
export const SERVICE_CHAT_LINKS: Record<ServiceId, string> =
  Object.fromEntries(SERVICE_IDS.map((s) =>
    [s, `/client/chat?service=${s}`])) as Record<ServiceId, string>;

const re = (...parts: string[]) => new RegExp(parts.join("|"), "iu");
const V = "(?:chang|switch|replac|swap|redo|different|another|new)\\w*";
const N = "\\b(?:concept|direction|idea)\\b";
const CONCEPT = re(`${V}[^.]{0,40}${N}`, `${N}[^.]{0,40}${V}`,
  "(?:غيّ?ر|بدّ?ل|تغيير|تبديل)[^.]{0,40}(?:الفكرة|الاتجاه|المفهوم)",
  "(?:الفكرة|الاتجاه|المفهوم)[^.]{0,40}(?:تغيير|مختلف|أخرى)");
const LOGO = re("\\blogo\\b", "شعار", "لوجو");
const SOCIAL = re("\\b(?:social|instagram|facebook|tiktok|snapchat)\\b",
  "\\b(?:reels?|posts?)\\b", "منشورات|انستغرام|إنستغرام|سوشيال");
const CAMPAIGN = re("\\b(?:ads?|advert\\w*|campaigns?|boost\\w*|"
  + "sponsored)\\b", "إعلان|إعلانات|حملة|حملات|ترويج");
const SEO = re("\\b(?:seo|geo|keywords?|search (?:ranking|engine|"
  + "visibility)|google ranking)\\b", "تحسين محركات البحث|كلمات مفتاحية");
const WEBSITE = re("\\b(?:website|web site|landing page)\\b",
  "موقع إلكتروني|موقع ويب");
const FACT = re("\\b(?:phone|mobile|address|prices?|hours|staff|email)\\b",
  "رقم (?:الهاتف|الجوال)|هاتف|عنوان|الأسعار|سعر|ساعات|الموظف");
/** The words of a request to start another service. */
const WANTS = re("\\b(?:design|create|make|build|need|want|add|start|"
  + "run|manage|also|too)\\b", "نريد|أريد|صمّ?موا|أضيفوا|ابدأوا");
/** The words of a look change on the site: not a fact, not a service. */
const LOOK = re("\\b(?:big|small|large|tiny|huge|font|size|colou?r|move|"
  + "position|style|bold|align)\\w*", "أكبر|أصغر|خط|لون|حجم|انقل");
/** The words of a correction: the fact is now different. */
const FIXES = re("\\b(?:is|are|now|new|wrong|correct|update|moved|"
  + "changed|from)\\b", "تغيّ?ر|الجديد|أصبح|خطأ|صحّ?حوا");

/** Which kind of change these words ask for. */
export function classifyChange(words: string, current: ServiceId =
  "website"): { kind: ChangeKind; service?: ServiceId } {
  if (CONCEPT.test(words)) return { kind: "concept" };
  const look = LOOK.test(words);
  if (!look && WANTS.test(words)) {
    // another service's work is never taken inside this order (4rk)
    const other = ([["logo", LOGO], ["social-campaigns", CAMPAIGN],
      ["seo-geo", SEO], ["social-content", SOCIAL],
      ["website", WEBSITE]] as [ServiceId, RegExp][])
      .find(([id, rx]) => id !== current && rx.test(words));
    if (other) return { kind: "service", service: other[0] };
  }
  return FACT.test(words) && FIXES.test(words) && !look
    ? { kind: "fact" } : { kind: "ordinary" };
}

export const LOCKED_WORDS = {
  en: "Your concept is locked. Changes stay within it.",
  ar: "فكرتك مثبّتة. التعديلات تبقى ضمنها." } as const;
export const USE_PICK_SCREEN = {
  en: "You can still change your pick on the concepts page.",
  ar: "ما زال بإمكانك تغيير اختيارك من صفحة الأفكار." } as const;
export const ANOTHER_SERVICE = {
  en: "That is a different service, with its own chat:",
  ar: "هذه خدمة مختلفة ولها محادثتها الخاصة:" } as const;
export const FACT_DONE = {
  en: "Noted. We put that right now; it does not use a round.",
  ar: "تم. نصحّح ذلك الآن ولا يُحسب جولة تعديل." } as const;
