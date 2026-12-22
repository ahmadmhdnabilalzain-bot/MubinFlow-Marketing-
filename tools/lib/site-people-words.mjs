// Words that read as people where software does the work: "AI
// specialists" is taken for human experts (three reviewers of the first
// paid site, 22 December). A client's own filed line that says it is
// written again by us, never carried word for word. Pure.
const PEOPLE = new RegExp('\\bAI (?:specialists?|experts?|professionals?)\\b'
  + '|(?:متخصص|خبراء|خبير)[\\u0621-\\u064A]*\\s+(?:في\\s+|ب)?'
  + '(?:ال)?ذكاء\\s+(?:ال)?[اإ]صطناعي', 'iu');

/** The words found, or null. */
export const peopleWordsIn = (text) => PEOPLE.exec(String(text ?? ''))?.[0]
  ?? null;
