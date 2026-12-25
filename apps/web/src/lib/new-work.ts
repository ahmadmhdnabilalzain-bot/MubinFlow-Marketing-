// Whether a message on the thread asks for more work than the order
// holds. Rules only: it needs a request, "more", and a thing we make.
// TODO: a request worded another way passes as an answer and is read by
// the team; a judge would catch it, at a model call a message.
const EN_ASK = new RegExp("\\b(can|could|will|would) (you|we)\\b"
  + "|\\bplease\\b|\\bwe (also )?(want|need|would like)\\b"
  + "|^\\s*(add|make|design|build|create)\\b", "i");
const EN_MORE = new RegExp("\\b(also|another|second|extra|additional"
  + "|add|too|as well|make|design|build|create|need|want)\\b", "i");
/** "a letterhead please": an order in three words. */
const EN_ORDER =
  /^\s*(a|an|one|two|some|\d+)\s[^.?!]{0,40}\bplease\b/i;
const en = (words: string) =>
  new RegExp(`\\b(${words})s?\\b(?! colou?r)`, "i");
const EN_OURS = en("logo|website|web ?site|video|post|ad|advert|campaign"
  + "|seo|business card|letterhead|presentation|stamp|signature");
const EN_UNSOLD = en("app|menu|flyer|brochure|leaflet|poster|banner"
  + "|signage|sign ?board|packaging");

const AR_ASK = /هل يمكن|ممكن|نريد|نحتاج|أريد|أحتاج|أضيفوا|أضف|صمموا/;
const AR_MORE = /أيض|كذلك|إضاف|أضف|أضيف|آخر|أخرى|ثاني|صمموا|تصميم/;
const AR_OURS = /شعار|موقع|فيديو|منشور|إعلان|حملة/;
const AR_UNSOLD = /تطبيق|قائمة طعام|مطوي|لافتة|تغليف/;

const asks = (text: string, thing: RegExp, ar: RegExp): boolean =>
  (thing.test(text) && (EN_ORDER.test(text)
    || (EN_ASK.test(text) && EN_MORE.test(text))))
  || (AR_ASK.test(text) && AR_MORE.test(text) && ar.test(text));

/** A request for a thing we do not make, and for nothing of ours. */
export const asksUnsold = (text: string): boolean =>
  asks(text, EN_UNSOLD, AR_UNSOLD)
  && !EN_OURS.test(text) && !AR_OURS.test(text);

export const asksNewWork = (text: string): boolean =>
  asks(text, EN_OURS, AR_OURS);
