// A made-up UAE cafe for tests and the live run. It is not a real
// business: the licence, phones and addresses are invented.
export const cafeBrief = {
  contact: 'Salma Al Mansoori, owner, salma@zaytoon-cafe-dubai.com',
  offer: 'Specialty coffee and fresh Emirati breakfast for office workers '
    + 'and families in Al Quoz, Dubai.',
  goal: 'Look warm and premium, work small on a cup sleeve and on a phone.',
  whyUs: 'Slow-roasted beans from a small roaster and a mother\'s '
    + 'machboos recipe on the weekend menu.',
  feel: 'Warm, olive green, hand-made, not corporate.',
};

export const cafeSheet = () => ({
  languages: ['en', 'ar'],
  sector: 'hospitality',
  legalName: { en: 'Zaytoon Cafe LLC', ar: 'مقهى زيتون ذ.م.م' },
  tradeName: { en: 'Zaytoon Cafe', ar: 'مقهى زيتون' },
  licence: { number: { value: '1184357', status: 'confirmed' },
    authority: { en: 'Dubai Department of Economy and Tourism',
      ar: 'دائرة الاقتصاد والسياحة في دبي', status: 'confirmed' } },
  address: { en: 'Warehouse 4, Street 8, Al Quoz Industrial Area 3, Dubai',
    ar: 'مستودع 4، شارع 8، القوز الصناعية 3، دبي', status: 'confirmed' },
  // a cafe people walk into: its street address may be shown (ban 43)
  store: true,
  phones: ['+971 4 555 0182'],
  whatsapp: '+971 50 555 0147',
  email: 'hello@zaytoon-cafe-dubai.com',
  web: 'https://zaytoon-cafe-dubai.com',
  social: [{ network: 'Instagram', handle: '@zaytooncafe.dxb' }],
  hours: { en: 'Daily, 7 am to 10 pm', ar: 'يومياً، من ٧ صباحاً إلى ١٠ مساءً' },
  about: { en: 'Slow-roasted coffee and a home-style Emirati breakfast, '
    + 'made fresh every morning in Al Quoz.',
  ar: 'قهوة محمصة ببطء وفطور إماراتي منزلي، يُحضَّر طازجاً كل صباح في القوز.' },
  services: [{ en: 'Specialty coffee', ar: 'قهوة مختصة' },
    { en: 'Emirati breakfast', ar: 'فطور إماراتي' },
    { en: 'Catering for offices', ar: 'تقديم الطعام للمكاتب' }],
  people: [{ name: { en: 'Salma Al Mansoori', ar: 'سلمى المنصوري' },
    title: { en: 'Owner', ar: 'المالكة' }, phone: '+971 50 555 0163',
    email: 'salma@zaytoon-cafe-dubai.com', status: 'confirmed' }],
  stampWording: { en: 'Zaytoon Cafe LLC', ar: 'مقهى زيتون ذ.م.م' },
  wordingCleared: true,
  signed: { by: 'Salma Al Mansoori', role: 'Owner', on: '2026-12-20' },
});
