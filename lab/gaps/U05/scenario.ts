// U05 live scenario, part 1: what the host read from a real public
// UAE business site (a bookshop chain with stores in Dubai and Abu Dhabi, read today with tools/web.mjs; the site is named in the report, not here)
// is recorded; the agents' section-13 questions are put through the
// gate. Run: cd apps/web && npx tsx ../../lab/gaps/U05/scenario.ts
import {
  marketingQuestionRefusal, marketingQuestionsView,
} from "../../../packages/engine/src/marketing/brief-standing";
import {
  marketingArabicFault, marketingArabicGround, marketingPlanLanguages,
} from "../../../packages/engine/src/marketing/brief-routes";

// Read from the site (home and store pages): name in two scripts,
// phone, stores with address and opening hours, English and Arabic books.
const recorded = ["snapshot.legalName", "snapshot.phone",
  "snapshot.address", "offerAndSalesProcess.openingHours",
  "snapshot.customerLanguageShare"];
const NK = { notKnown: "to be agreed", askedOf: "the owner" };
const body = {
  snapshot: { legalName: "Name read from site",
    phone: "+971-4-000-0000 (read from site)", address: "Mall store, Dubai (read from site)",
    customerLanguageShare: NK, licenceNumber: NK },
  offerAndSalesProcess: { openingHours: "per store page",
    whoAnswers: NK },
};
const q = (field: string, ask: string) => ({ field, group: "business",
  ask, why: "needed" });
// What an agent might ask, case by case: nothing is scripted. Some
// re-ask what was read; some ask what only the client can say.
const agentQuestions = [
  q("snapshot.phone", "What is your phone number?"),
  q("snapshot.address", "Where is your shop?"),
  q("offerAndSalesProcess.openingHours", "When are you open?"),
  q("snapshot.legalName", "What is the company's name?"),
  q("settings.offers", "Do you want prices in the campaign?"),
  q("settings.comments", "Who answers comments?"),
  q("snapshot.licenceNumber", "What is the trade licence number?"),
  q("offerAndSalesProcess.whoAnswers", "Who answers enquiries?"),
];
const view = marketingQuestionsView({ ...body, questionsForClient:
  { questions: agentQuestions } }, recorded);
const kept = view.flatMap((g) => g.questions.map((x) => x.field));
console.log("recorded from the site:", recorded.join(", "));
for (const x of agentQuestions) {
  const why = marketingQuestionRefusal(x.field, body, recorded);
  console.log(why === null ? "ASKED   " : "REFUSED ", x.field,
    why === null ? "" : `(${why})`);
}
console.log("questions that reach the agency's list:", kept.join(", "));
const wrong = kept.filter((f) => recorded.includes(f)
  || f.startsWith("settings."));
if (wrong.length > 0) { console.log("FAIL repeats:", wrong); process.exit(1); }
console.log("PASS no question repeats what was read or set");

// Arabic (4bm): the site has Arabic books and an Arabic name, which
// is not a ground. No Arabic posts observed, box unticked: English.
const none = marketingArabicGround({ observedArabicPosts: [],
  considerArabic: false });
console.log("ground with a bilingual site only:", none,
  "-> languages", marketingPlanLanguages(none),
  "| fault:", marketingArabicFault(["en", "ar"], none));
const box = marketingArabicGround({ observedArabicPosts: [],
  considerArabic: true });
console.log("ground with the box ticked:", box,
  "-> languages", marketingPlanLanguages(box));
