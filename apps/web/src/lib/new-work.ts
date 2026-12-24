// Whether a message on the thread asks for more work than the order
// holds. Rules only: it needs a request, "more", and a thing we make.
// TODO: a request worded another way passes as an answer and is read by
// the team; a judge would catch it, at a model call a message.
const EN_ASK = new RegExp("\\b(can|could|will|would) (you|we)\\b"
  + "|\\bplease\\b|\\bwe (also )?(want|need|would like)\\b"
  + "|^\\s*(add|make|design|build|create)\\b", "i");
const EN_MORE = new RegExp("\\b(also|another|second|extra|additional"
  + "|add|too|as well|make|design|build|create|need|want)\\b", "i");
const EN_THING = new RegExp("\\b(logo|website|web ?site|app|video|post"
  + "|menu|flyer|brochure|leaflet|poster|banner|ad|advert|campaign"
  + "|signage|packaging|business card)s?\\b(?! colou?r)", "i");

const AR_ASK = /هل يمكن|ممكن|نريد|نحتاج|أريد|أحتاج|أضيفوا|أضف|صمموا/;
const AR_MORE = /أيض|كذلك|إضاف|أضف|أضيف|آخر|أخرى|ثاني|صمموا|تصميم/;
const AR_THING =
  /شعار|موقع|تطبيق|فيديو|منشور|قائمة طعام|مطوي|إعلان|حملة|لافتة|تغليف/;

export const asksNewWork = (text: string): boolean =>
  (EN_ASK.test(text) && EN_MORE.test(text) && EN_THING.test(text))
  || (AR_ASK.test(text) && AR_MORE.test(text) && AR_THING.test(text));
