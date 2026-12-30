// The words of the team's queue, in both languages. Team screens only:
// no client reads them.
import { clientLine } from "../../../../org/client-arabic/lines";
import { l, type Lang, type L } from "../owner/model";

/** 4wa: a line whose Arabic waits for the check shows its English. */
const held = (en: string): L => l(en, en);

export const KINDS: Record<string, L> = {
  "piece-held": l("A post is held and the client is waiting for it",
    "منشور محجوز والعميل بانتظاره"),
  "piece-left": l("A post went out with a remark still open",
    "مضى منشور وما زالت عليه ملاحظة"),
  "month-late": l("A month of posts is running late",
    "محتوى الشهر متأخر"),
  "video-late": l("A video with an approved script is not made yet",
    "فيديو بنص معتمد لم يُنجز بعد"),
  "campaign-unconfirmed": l("A campaign start has no recorded answer. "
    + "Check the platform before anything is sent again",
    "أُرسل بدء حملة ولا رد مسجلاً. راجعوا المنصة قبل أي إرسال جديد"),
  "piece-not-posted": l("An approved piece did not become a post",
    "قطعة معتمدة لم تتحول إلى منشور"),
  "issue-reply": l("A website client was asked what the issue is. "
    + "Read their answer", "سُئل عميل الموقع عن المشكلة. اقرأوا رده"),
  "ads-door": l("A running ads order: comments under its ads cannot be "
    + "read here. Read and answer them by hand",
    "طلب إعلانات قيد التشغيل: لا يمكن قراءة التعليقات على إعلاناته هنا. "
    + "اقرأوها وردوا عليها يدوياً"),
  "comment-unread": l("A client's comment could not be read",
    "تعذرت قراءة تعليق من العميل"),
  "reading-missed": l("A reading of figures has failed for a day",
    "قراءة الأرقام متعثرة منذ يوم كامل"),
  triage: l("A job gave up or ran slow. Read what was recorded",
    "مهمة توقفت أو تأخرت. اقرأوا ما سُجل"),
  "schedule-config-fault": l("The settings of a scheduling order cannot "
    + "be read, so nothing is planned for it",
    "تتعذر قراءة إعدادات طلب جدولة، فلا يُخطط له شيء"),
  "maker-paused": l("A paid order waits because the maker it needs is "
    + "paused. Join the maker, then the order runs on",
    "طلب مدفوع ينتظر لأن أداة الصنع اللازمة له متوقفة. أعيدوا ربطها "
    + "فيستمر الطلب"),
  "tried-three-times": l("Answered three times and still not done. A "
    + "person takes it from here",
    "تم الرد ثلاث مرات ولم يُنجز بعد. يتولاه شخص من الآن"),
  "reply-waits": l("A reply to a client waits for a person: no agent is "
    + "asked again. Read the draft and answer it",
    "رد على عميل ينتظر شخصاً ولن يُسأل أي وكيل مرة أخرى. اقرأوا "
    + "المسودة وأجيبوا"),
  "row-waits": clientLine("team-matter.rowWaits"),
  "read-back-waiting": l("A paid website order waits for the page "
    + "that reads its brief back to the client. Make that page",
    "طلب موقع مدفوع ينتظر صفحة تعيد قراءة موجزه على العميل. أعدوا "
    + "الصفحة"),
  "payment-held": l("A payment is held and the order's work waits. "
    + "Read what was paid and what the order asks, settle it with the "
    + "client, then tell them", "دفعة محتجزة والعمل على الطلب متوقف. "
    + "راجعوا المبلغ المدفوع وما يطلبه الطلب، وسووا الأمر مع العميل ثم "
    + "أبلغوه"),
  "payment-twice": l("The client paid twice for one order. Arrange the "
    + "second amount with them, then tell them what was done",
    "دفع العميل مرتين لطلب واحد. رتبوا أمر المبلغ الثاني معه ثم أبلغوه "
    + "بما تم"),
  "client-asks-to-stop": l("A client asks us to stop. Read their words. "
    + "Nothing has been cancelled or refunded", "عميل يطلب إيقاف العمل. "
    + "اقرأوا كلامه. لم يُلغَ شيء ولم يُرد أي مبلغ"),
  "price-not-set": l("A client is ready to pay and no price is set. "
    + "Nothing was charged. Set the price, then tell the client",
    "عميل جاهز للدفع ولم يُحدَّد السعر. لم يُخصم أي مبلغ. حدّدوا السعر "
    + "ثم أبلغوا العميل"),
  "notice-lost": l("A client was not told of a message: its notice "
    + "cannot be put. Put the record right, then it goes",
    "لم يُبلَّغ العميل برسالة لأن إشعارها لا يُرسل. أصلحوا السجل "
    + "فيُرسل"),
  "approved-copy": l("The copy of a document the client signed cannot "
    + "be read. Restore it, so they can read what they approved",
    "نسخة المستند التي وقّعها العميل لا تُقرأ. استعيدوها ليقرأ ما "
    + "وافق عليه"),
  "port-missing": l("A paid order cannot run: something it needs is not "
    + "joined. Join it, then the order runs on",
    "طلب مدفوع لا يمكن تنفيذه لأن أداة يحتاج إليها غير مربوطة. اربطوها "
    + "فيستمر الطلب"),
  "logo-brief-maker": l("A paid logo order waits: its brief cannot be "
    + "made. Put right what is recorded, then it runs on",
    "طلب شعار مدفوع ينتظر لأن موجزه لم يُنجز. أصلحوا السبب المسجل "
    + "فيستمر الطلب"),
  "form-flood": l("A website form is far busier than usual. Look whether "
    + "it is an attack", "نموذج في أحد المواقع يستقبل أكثر من المعتاد "
    + "بكثير. تحققوا إن كان هجومًا"),
  "form-unsent": l("Website enquiries could not be e-mailed to a client",
    "تعذر إرسال استفسارات الموقع إلى العميل بالبريد"),
  "launch-stuck": l("A website could not be put live and is waiting",
    "تعذر نشر أحد المواقع وهو بالانتظار"),
  "service-silent": l("The service that does the work has stopped "
    + "answering. It must be restarted", "توقفت الخدمة التي تنجز العمل عن "
    + "الاستجابة. يجب إعادة تشغيلها"),
  "host-backup-confirmed": l("The client confirmed their host's backup. "
    + "The launch goes on by itself", "أكد العميل وجود نسخة احتياطية عند "
    + "المستضيف. ويستمر النشر من تلقاء نفسه"),
  "ads-held": l("An ads campaign is held and needs a look",
    "حملة إعلانية متوقفة وتحتاج إلى مراجعة"),
  "ads-release": l("A regulated ad's words need a person to read them",
    "كلمات إعلان لنشاط خاضع للتنظيم تحتاج إلى مراجعة قبل النشر"),
  "silence-setting-unread": l("The client's answer time could not be "
    + "read, so nothing is approved by silence", "تعذرت قراءة مهلة رد "
    + "العميل، فلا يُعتمد شيء بالسكوت"),
  "idea-not-picked": l("A campaign idea is not picked, so nothing is "
    + "being made", "لم تُختر فكرة الحملة، فلا يُنجز شيء"),
  "client-not-told": l("A message to a client has not been sent, so "
    + "nothing is approved by silence", "لم تُرسل رسالة إلى العميل، فلا "
    + "يُعتمد شيء بالسكوت"),
  // both lines are the queue's own lead, until its Arabic is checked
  "agent-asks": l("What is waiting for one of us", "ما ينتظر أحدنا"),
  "waits-for-yes": l("We did not make a change the client asked for, and "
    + "they have not approved the piece. Ask them",
    "لم نُجرِ تعديلاً طلبه العميل، ولم يعتمد القطعة بعد. اسألوه"),
  "film-unwatched": l("Nobody has watched this film yet",
    "لم يشاهد أحد هذا الفيلم بعد"),
  "talk-holds-piece": l("A talk about this piece is not yet confirmed, so "
    + "it is held", "لم يُؤكد بعد نقاش حول هذه القطعة، فهي محجوزة"),
  "card-failed-thrice": l("A client's card has failed three times on one "
    + "order. Nothing was charged and no work has started. Contact them",
    "تعذر الدفع ببطاقة العميل ثلاث مرات في طلب واحد. لم يُخصم أي مبلغ "
    + "ولم يبدأ العمل. تواصلوا معه"),
};
export const kindWords = (kind: string, lang: Lang): string =>
  KINDS[kind]?.[lang] ?? kind;

export const WORDS = {
  title: l("Team queue", "قائمة الفريق"),
  openRows: held("Open matters of the agents"),
  toAnswer: held("To answer"),
  aPerson: held("a person of the team"),
  saidOnIt: held("Said on it"),
  noted: held("Noted, not an answer"),
  draft: held("The reply that waits"),
  carried: held("Answered, being carried out"),
  toRow: held("Answer on its row"),
  dailyAed: held("Daily figure now set, AED (0 if paused)"),
  arabicReply: held("Your reply in Arabic"),
  stopNoted: held("A stop is only noted here: the order is not delivered, "
    + "so this row stays open."),
  notices: held("Come to the team"),
  newDate: held("The date it goes out (Gulf time)"),
  reasonLine: held("Your reason, in one line"),
  buysOnce: held("this buys the piece once more"),
  forClient: held("What the client reads (leave empty for the usual "
    + "line)"),
  lead: l("What is waiting for one of us, the longest first.",
    "ما ينتظر أحدنا، الأقدم أولاً."),
  open: l("Waiting", "بانتظارنا"), closed: l("Closed", "مغلقة"),
  lostTake: l("The last take's result was lost; it may already have been "
    + "paid. Pressing buys ONE new take.", "ضاعت نتيجة آخر محاولة، وربما "
    + "دُفع ثمنها فعلاً. الضغط يشتري محاولة جديدة واحدة."),
  buyTake: l("Buy one new take", "اشتروا محاولة جديدة واحدة"),
  client: l("Client", "العميل"), all: l("All clients", "كل العملاء"),
  apply: l("Show", "عرض"), order: l("Order", "الطلب"),
  piece: l("Piece", "القطعة"), recorded: l("What was recorded",
    "ما سُجل"), view: l("Open the piece or order", "فتح القطعة أو الطلب"),
  retryLaunch: l("Try the launch again", "إعادة محاولة النشر"),
  retryLaunchWhy: l("This website failed to launch three times and waits. "
    + "Put right what stopped it, then let it try again.", "تعذر نشر هذا "
    + "الموقع ثلاث مرات وهو بالانتظار. أصلحوا سبب التعذر ثم أعيدوا "
    + "المحاولة."),
  owner: l("Open the order on the dashboard", "فتح الطلب في اللوحة"),
  back: l("Back to the queue", "العودة إلى القائمة"),
  take: l("Take it", "أتولاها"), giveBack: l("Give it back", "أتركها"),
  note: l("What you did", "ما الذي فعلته"),
  done: l("Mark done", "تمت"), history: l("History", "السجل"),
  none: l("Nothing is waiting.", "لا شيء بانتظاركم."),
  noneClosed: l("Nothing closed yet.", "لا شيء مغلقاً بعد."),
  failed: l("The queue cannot be read just now. Reload the page.",
    "تتعذر قراءة القائمة الآن. أعيدوا تحميل الصفحة."),
  gone: l("That item is not on the queue.", "هذا البند ليس في القائمة."),
  comment: l("The client's words", "كلمات العميل"),
  caption: l("Caption", "النص"), platform: l("Platform", "المنصة"),
  day: l("Day", "اليوم"),
};

export const STATES: Record<string, L> = {
  open: l("Not taken", "لم يتولها أحد"), taken: l("Taken", "قيد المتابعة"),
  done: l("Done", "تمت"), released: l("Cleared by itself", "انتهت تلقائياً"),
};
export const ACTS: Record<string, L> = {
  taken: l("took it", "تولاها"), "given-back": l("gave it back", "تركها"),
  done: l("marked it done", "أنهاها"),
};
export const REFUSED: Record<string, L> = {
  "month-closed": l("This month's work is closed; nothing was bought.",
    "أُغلق عمل هذا الشهر؛ لم يُشترَ شيء."),
  taken: l("A colleague has this one.", "يتولاها أحد الزملاء."),
  done: l("This one is already closed.", "هذا البند مغلق."),
  changed: l("This changed since the page was read. Reload it.",
    "تغير هذا البند منذ قراءة الصفحة. أعيدوا تحميلها."),
  "closes-itself": l("This closes by itself once the comments can be "
    + "read, or the order stops.", "يُغلق هذا البند تلقائياً عند إمكان "
    + "قراءة التعليقات أو توقف الطلب."),
  "note-needed": l("Write what you did first.", "اكتبوا ما فعلتم أولاً."),
  "note-long": l("Too long for one note. Send a file, or two notes.",
    "أطول من ملاحظة واحدة. أرسلوها في ملف أو على ملاحظتين."),
  "not-found": WORDS.gone,
  moved: held("This row was answered or changed since the page was read; "
    + "nothing more was done."),
  refused: held("That answer is not taken for this row."),
  noted: held("Your words are noted. The row stays open."),
  "no-words": held("Write your reason first."),
  "no-date": held("Choose the date first."),
  "no-arabic": held("Write the Arabic of your reply too."),
  "no-figure": held("Write the daily figure first."),
  unfit: held("The line for the client holds a word of ours. Put it in "
    + "their words."),
  failed: l("That was not saved. Try again.", "لم يُحفظ. أعيدوا المحاولة."),
  "watch-it": clientLine("team-film.watchIt"),
  "answer-row": clientLine("team-matter.answerRow"),
  "film-no-words": clientLine("team-film.noWords"),
  "words-with-yes": clientLine("team-film.wordsWithYes"),
};

/** The film's own answers; their Arabic waits on the held list. */
export const FILM = {
  film: clientLine("team-film.film"), words: clientLine("team-film.words"),
  goesOn: clientLine("team-film.goesOn"),
  notGood: clientLine("team-film.notGood"),
  turned: clientLine("team-film.turned"),
};

/** How long ago, in whole days, hours or minutes. */
export function ago(at: string, now: number, lang: Lang): string {
  const min = Math.max(0, Math.floor((now - Date.parse(at)) / 60_000));
  const f = new Intl.RelativeTimeFormat(lang === "ar"
    ? "ar-AE-u-nu-latn" : "en-GB");
  return min >= 1440 ? f.format(-Math.floor(min / 1440), "day")
    : min >= 60 ? f.format(-Math.floor(min / 60), "hour")
      : f.format(-min, "minute");
}

/** The answers a row takes, as its buttons name them. */
export const PRESSES = {
  goOn: held("Run it again"),
  settled: held("Dealt with: give it back as it was"),
  /** Settling a row that gives nothing back. */
  close: held("Dealt with: close it"),
  stop: held("Stop: buy nothing"),
  "go-on": held("Let it go on"),
  remake: held("Make them again"),
  words: held("Record these words"),
  dealt: held("Dealt with: check again"),
  done: held("Done: the figure is set"),
  "send-draft": held("Send the draft as it is"),
  change: held("Have it redone as my words say"),
  "own-reply": held("Send my own reply"),
  "no-answer-needed": held("No answer needed"),
  "do-not-send": held("Decide not to send"),
  date: held("Set this date"),
};

/** What closes a row about a client's figures. */
export const CLOSES: Record<string, L> = {
  "days-not-read": held("Closes by itself when a day is read again."),
  "grant-lapse": held("Closes by itself when the access is renewed."),
  "week-behind": held("Closes by itself when the measure is back on its "
    + "path."),
  "post-behind": held("A post's result does not change: close it once it "
    + "is dealt with."),
  other: held("Nothing in the product closes this row yet."),
};
