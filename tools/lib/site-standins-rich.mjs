// Varied filler for a rehearsal that runs the whole-site gates: a page
// of it is not thin, repeats no phrase and names the UAE. It says
// nothing about the business; the paid writer writes the true words.
const EN = ('morning oven counter window shelf basket order tray paper '
  + 'ribbon table street garden market season recipe flour butter honey '
  + 'almond lemon cocoa cream berry date saffron cardamom rose crumb '
  + 'crust slice box card note message visit queue corner door lamp '
  + 'bench cloth spoon whisk bowl jar sugar salt yeast grain milk fig '
  + 'mango plum walnut sesame vanilla ginger mint clove').split(' ');
const AR = ('صباح فرن رف سلة طلب صينية ورق شريط طاولة شارع حديقة سوق موسم '
  + 'وصفة دقيق زبدة عسل لوز ليمون كاكاو قشدة توت تمر زعفران هيل ورد فتات '
  + 'قشرة شريحة علبة بطاقة رسالة زيارة ركن باب مصباح مقعد قماش ملعقة وعاء '
  + 'سكر ملح خميرة حبوب حليب تين مانجو برقوق جوز سمسم فانيليا زنجبيل نعناع '
  + 'قرنفل نافذة').split(' ');

const seedOf = (text) => [...text].reduce((n, c) =>
  (n * 31 + c.charCodeAt(0)) % 2147483647, 7);

/** `sentences` sentences of nine pool words each, fixed by the seed. */
function lines(pool, seed, sentences) {
  let n = seed;
  const next = () => {
    n = (n * 48271) % 2147483647;
    return pool[n % pool.length];
  };
  return Array.from({ length: sentences }, () => {
    const s = Array.from({ length: 9 }, next).join(' ');
    return `${s[0].toUpperCase()}${s.slice(1)}.`;
  }).join(' ');
}

/** A page's three blocks in one language, [lead, one, two]: each an
 * answer block of 40 to 60 words and a second paragraph. */
export function richBlocks(page, lang) {
  const pool = lang === 'ar' ? AR : EN;
  const uae = lang === 'ar' ? 'نحن في الإمارات.' : 'We are in the UAE.';
  return [0, 1, 2].map((i) => {
    const seed = `${page}:${lang}:${i}`;
    const answer = lines(pool, seedOf(seed), 5);
    return `${i ? answer : `${uae} ${answer}`}\n\n${
      lines(pool, seedOf(`${seed}:more`), 4)}`;
  });
}

/** `n` varied sentences for one slot, the same for the same `key`: no
 * two slots of a page say the same thing. */
export const varied = (lang, key, n = 1) => lines(lang === 'ar' ? AR : EN,
  seedOf(`${lang}:${key}`), n);

/** True when a rehearsal asked for copy the whole-site gates can read. */
export const richCopy = (env = process.env) => env.MF_STANDIN_COPY === 'rich';
