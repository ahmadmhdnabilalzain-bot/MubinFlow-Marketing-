// What a request for a change is, before it costs a round (LEDGER 4rk,
// 4rl, 4qy): a change of concept is refused once the pick is locked; a
// request for another service goes to that service's own chat; a fact
// of the client's own (phone, address, names, prices, hours) is put
// right at once and never uses a round. Words, not a model, decide:
// a request that none of these catches goes on as an ordinary change.
export type ChangeKind = "concept" | "service" | "fact" | "ordinary";

const re = (...parts: string[]) => new RegExp(parts.join("|"), "iu");
const V = "(?:chang|switch|replac|swap|redo|different|another|new)\\w*";
const N = "\\b(?:concept|direction|idea)\\b";
const CONCEPT = re(`${V}[^.]{0,40}${N}`, `${N}[^.]{0,40}${V}`,
  "(?:غيّ?ر|بدّ?ل|تغيير|تبديل)[^.]{0,40}(?:الفكرة|الاتجاه|المفهوم)",
  "(?:الفكرة|الاتجاه|المفهوم)[^.]{0,40}(?:تغيير|مختلف|أخرى)");
const LOGO = re("\\blogo\\b", "شعار", "لوجو");
const SOCIAL = re("\\b(?:social|instagram|facebook|tiktok|snapchat)\\b",
  "\\b(?:reels?|posts?)\\b", "منشورات|انستغرام|إنستغرام|سوشيال");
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

const SEO = re("\\b(?:seo|geo|search engines?)\\b", "محركات البحث");
const CAMPAIGN = re("\\b(?:campaigns?|schedul\\w*|ads?|advert\\w*)\\b",
  "حملة|حملات|جدولة|إعلان");
const LATER = re("\\b(?:ugc|photograph\\w*|videograph\\w*)\\b",
  "تصوير|فيديو");

/** Which kind of change these words ask for. */
function serviceOf(words: string): string | null {
  if (LOGO.test(words)) return "logo";
  if (SEO.test(words)) return "seo-geo";
  if (CAMPAIGN.test(words)) return "social-campaigns";
  if (SOCIAL.test(words)) return "social-content";
  return LATER.test(words) ? "photography" : null;
}

export function classifyChange(words: string):
{ kind: ChangeKind; service?: string } {
  if (CONCEPT.test(words)) return { kind: "concept" };
  const look = LOOK.test(words);
  if (!look && WANTS.test(words)) {
    const svc = serviceOf(words);
    if (svc) return { kind: "service", service: svc };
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
export const COMING_LATER = {
  en: "That service is coming later. We will tell you when it opens.",
  ar: "هذه الخدمة قادمة لاحقًا، وسنخبرك عند إطلاقها." } as const;
export const FACT_DONE = {
  en: "Noted. We put that right now; it does not use a round.",
  ar: "تم. نصحّح ذلك الآن ولا يُحسب جولة تعديل." } as const;
