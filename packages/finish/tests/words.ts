// The words of the proof film: a title and a caption line in
// English, then in Arabic, as layers of the timeline. A made-up cafe.
const at = (id: string, component: string, start: number,
  props: Record<string, unknown>) => ({ id, component, at: start,
  seconds: 1.6, props });
const panel = { panel: "solid", panelColor: "#111418" };
const line = (lang: "en" | "ar", ws: string[]) => ws.map((text, i) => ({
  text, lang, from: i * 9, to: i * 9 + 8 }));

export const words = () => [
  at("title-en", "headline", 0.2, { text: { text: "Fresh coffee, every "
    + "morning", lang: "en" }, size: 96, y: 0.3, build: "word", ...panel }),
  at("caption-en", "caption", 0.2, { words: line("en", ["Roasted", "in",
    "the", "city", "daily"]), size: 56, y: 0.6, ...panel }),
  at("title-ar", "headline", 2.4, { text: { text: "قهوة طازجة كل صباح",
    lang: "ar" }, size: 96, y: 0.3, build: "word", ...panel }),
  at("caption-ar", "caption", 2.4, { words: line("ar", ["محمصة", "في",
    "المدينة", "كل", "يوم"]), size: 56, y: 0.6, ...panel }),
];

/** A caption whose words sit on the picture in a colour close to it:
 * a ground too weak to read. The studio's measuring pass refuses it. */
export const faint = () => [at("caption-faint", "caption", 0.2, {
  words: line("en", ["Barely", "there"]), size: 56, y: 0.6,
  color: "#8a7a6a", activeColor: "#8a7a6a", panel: "none" })];
