// A person's stop counts at any length; a sentence that says the
// opposite is no stop.
import { describe, expect, it } from "vitest";
import { saysStop } from "../src/says-stop";

const STOP = ["Stop.", "stop", "No.", "no!", "Cancel", "Stop this one.",
  "Please stop it.", "Do not send it.", "Don't post this.",
  "Do not publish", "No, stop.", "لا ترسل", "أوقف", "أوقفوا هذا المنشور",
  "لا", "توقف.", "لا تنشروا هذا", "ألغوا المنشور", "من فضلك أوقف",
  "لا ترسلوا شيئا"];
const NOT = [
  "do not stop", "Don't stop now.", "no need to stop", "Never stop asking.",
  "Please do not cancel it.", "There is no reason to stop.",
  "We should not stop.", "Carry on without stopping.",
  "You needn't stop it.", "I do not want you to stop.",
  "Yes, fine.", "No problem, go ahead.",
  "لا توقف", "لا توقفوا المنشور", "لا داعي للتوقف", "لا داعي لإيقافه",
  "لا تلغوا الطلب", "لا تتوقفوا", "استمروا دون توقف",
  "لا أريد أن توقفوا", "لا حاجة إلى الإلغاء", "بدون إيقاف النشر",
  "نعم، لا مشكلة"];

describe("a person's stop", () => {
  it.each(STOP)("%s stops", (words) => expect(saysStop(words)).toBe(true));
  it.each(NOT)("%s does not", (words) =>
    expect(saysStop(words)).toBe(false));
});
