// The words of the owner's records and retired-lesson screens, in both
// languages. No client reads them.
import { l } from "./model";

export const NOTES = {
  processes: l("Job process", "عملية المهام"),
  lost: l("Not heard from", "لا إشارة منها"),
  never: l("No job process has ever reported. Check that it is running",
    "لم تُبلغ أي عملية مهام قط. تأكدوا من أنها تعمل"),
  clients: l("Clients the jobs wait on", "عملاء تنتظرهم المهام"),
  closed: l("Orders closed after silence", "طلبات أُغلقت بعد الصمت"),
  moved: l("First publishing days moved", "أيام نشر أولى تأجلت"),
  lessons: l("Lessons due to be retired", "دروس حان وقت إيقافها"),
  decide: l("Decide", "القرار"), none: l("None.", "لا شيء."),
  retire: l("Retire", "إيقاف"), done: l("Saved.", "تم الحفظ."),
  failed: l("That was not saved. Try again.",
    "لم يُحفظ. أعيدوا المحاولة."),
};
