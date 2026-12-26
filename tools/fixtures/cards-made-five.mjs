// Five cards of the made-up order that each break card rules: typed
// product names, a licence line, a stock look, a product left out, a
// product still to come and a part offer. No model wrote them.
const card = (n, more) => ({ id: `council-${n}`,
  centralIdea: 'One shop, two systems',
  heroTreatment: 'The stock screen, {product:1}, beside {product:2}.',
  headline: 'Count it once.', message: '{product:1} and {product:2}.',
  lookAndFeel: '#F3EEE2 on #12302A.', motion: 'A slow settle.', ...more });

export const MADE_FIVE = [
  card(1, { centralIdea: 'The shelves',
    message: 'Nakhla - Stock counts the shelves for every shop.' }),
  card(2, { heroTreatment: 'Six rings orbit a core; the stock screen.' }),
  card(3, { centralIdea: 'The shelves',
    heroTreatment: 'The stock screen, {product:1}, alone.',
    message: '{product:1} counts the shelves.' }),
  card(4, { message: 'DET Licence No. 7001234. Payroll coming soon.' }),
  card(5, { centralIdea: 'Only the shelves', heroTreatment: 'A shelf.',
    message: 'Shelves, counted.' }),
];
