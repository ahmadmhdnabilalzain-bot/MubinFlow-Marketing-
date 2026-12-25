// A word the owner had taken out of our own headline (LEDGER 4zc): a
// built page that still says it is refused.
const REMOVED = /see complete business systems|شاهدوا أنظمة أعمال/i;

export const removedWords = (html) => (REMOVED.test(html)
  ? ['the headline as it was: it is said without the word see (4zc)'] : []);
