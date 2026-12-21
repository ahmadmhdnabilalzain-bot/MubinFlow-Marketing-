// Three fictional scripts for the ad-script check and its proof run: a
// cafe reel for reach, a clinic ad for revenue, a UGC product ad. No
// real business, person or figure: the businesses and files are made up.
// Every proof file named here is a stand-in for a dated client file.

const proof = (id, file, status = 'quotable') => ({ id, file, status });
const L = (t0, t1, say, picture, from = 'own', more = {}) => ({
  t0, t1, say, picture, from, ...more });

export const CAFE = {
  job: 'reach', stage: 'problem', lang: 'en',
  person: { trade: 'office manager', place: 'Business Bay',
    thisWeek: 'queued twelve minutes for a flat white, twice',
    feel: 'late and annoyed', want: 'a good coffee in under three minutes',
    whyNow: 'the nine o\'clock stand-up' },
  concept: { persona: 'Business Bay office managers on the morning run',
    angle: 'speed (outcome: ease, the people around them: the team)',
    offer: 'first morning order on WhatsApp', format: 'reel, 24 s' },
  proofRefs: [proof('P1', 'proof/timed-orders-2026-12-14.csv')],
  bigQuestion: 'Can a flat white be ready before the lift arrives?',
  guess: 'Five minutes? Three? Pause on the stopwatch.',
  turn: 'Ninety seconds: the order is poured from the app queue.',
  onScreen: 'Coffee before your nine o\'clock',
  firstFrame: 'Lift lobby queue, phone clock reads 8:52, hand on cup',
  hooks: {
    H1: { say: 'Business Bay office? Your coffee run takes how long?',
      visual: 'Wide shot of a lift lobby queue, phone clock 8:52',
      onScreen: 'Business Bay coffee run?' },
    H2: { say: 'Twelve minutes for one flat white. Twice this week.',
      visual: 'Close-up of a paper cup, a hand tapping a watch',
      onScreen: 'Twelve minutes. Twice. Really?' },
    H3: { say: 'Guess how fast we make your flat white.',
      visual: 'A stopwatch beside the espresso machine',
      onScreen: 'Guess our flat white time' } },
  lead: [
    L(0, 3, 'Business Bay office? Your coffee run takes how long?',
      'Lift lobby queue, phone clock 8:52', 'own', { open: true }),
    L(3, 6, 'Twelve minutes, twice this week. We timed ours instead.',
      'Phone stopwatch reset on the counter', 'own'),
    L(6, 9, 'Our orders last week averaged ninety seconds.',
      'Timed-orders sheet on a clipboard, date visible', 'own',
      { claim: true, proof: 'P1' })],
  body: [
    L(9, 13, 'So here is the question. Ready before the lift comes?',
      'Lift doors closing on an empty floor', 'own', { open: true }),
    L(13, 17, 'The order is poured while you are still in the lobby.',
      'Barista pours as the app order lands on a tablet', 'own'),
    L(17, 20, 'Ninety seconds, door to door.',
      'Stopwatch stops, cup slides across', 'own'),
    L(20, 22, 'Your team will ask where it came from.',
      'Colleague takes the cup at a desk', 'own', { open: true })],
  cta: { say: 'Message us on WhatsApp for your first morning order.',
    place: 'WhatsApp, the number on screen',
    after: 'You get the pick-up time in the reply.' },
  versions: { name: 'cafe-reel-V1-H1-C1' } };

export const CLINIC = {
  job: 'revenue', stage: 'solution', lang: 'en',
  person: { trade: 'parent of two', place: 'Al Nahda, Sharjah',
    thisWeek: 'put off a child\'s dental check for the third month',
    feel: 'guilty and busy', want: 'one visit after work',
    whyNow: 'school term resumes in January' },
  concept: { persona: 'Al Nahda parents who delay the children\'s check',
    angle: 'ease (outcome: ease, time: before term)',
    offer: 'book a check-up slot', format: 'ad, 30 s' },
  proofRefs: [proof('P1', 'proof/clinic-hours-2026-12-10.txt'),
    proof('P2', 'proof/parent-quote-consent-2026-12-11.pdf', 'not-yet')],
  bigQuestion: 'Can one visit fit between school pick-up and dinner?',
  guess: 'Think about your own Thursday. Pause there.',
  turn: 'Yes: the clinic stays open until ten at night.',
  onScreen: 'Dental check after school run',
  firstFrame: 'School bag on a waiting-room chair, clock at 4:40',
  hooks: {
    H1: { say: 'Al Nahda parent? The check you keep moving.',
      visual: 'A calendar with one date crossed out three times',
      onScreen: 'Al Nahda parents, still waiting?' },
    H2: { say: 'Is Thursday after school really too busy?',
      visual: 'Parent checks a phone in a car at a school gate',
      onScreen: 'Thursday after school, free?' },
    H3: { say: 'If dinner is at seven, a visit fits at five.',
      visual: 'Kitchen clock at 5:00, a school bag by the door',
      onScreen: 'Visit at five, dinner at seven' } },
  lead: [
    L(0, 3, 'Al Nahda parent? The check you keep moving.',
      'Calendar with a date crossed out', 'own', { open: true }),
    L(3, 7, 'Three months, one reason: no time after work.',
      'Parent in a car at the school gate', 'own'),
    L(7, 11, 'The clinic is open until ten at night.',
      'Clinic door sign with the hours, dated photo', 'own',
      { claim: true, proof: 'P1' })],
  body: [
    L(11, 16, 'So the question is simple. Can one visit fit your day?',
      'Parent glances at the dashboard clock', 'own', { open: true }),
    L(16, 21, 'Pick a slot after school. The visit is short.',
      'Child in the chair, nurse smiling, face cleared', 'own'),
    L(21, 25, 'Then you are home before dinner.',
      'Family at a table, plates set', 'built', { open: true })],
  cta: { say: 'Book a check-up slot on the link below.',
    place: 'The booking page behind the link',
    after: 'You pick a time and get a confirmation message.' },
  versions: { name: 'clinic-ad-V1-H1-C1' } };

export const UGC = {
  job: 'revenue', stage: 'product', lang: 'en',
  person: { trade: 'sales rep who drives between sites', place: 'Dubai',
    thisWeek: 'threw away two warm iced coffees from a parked car',
    feel: 'fed up', want: 'cold coffee at the third stop',
    whyNow: 'car interiors hit 60 degrees by noon' },
  concept: { persona: 'Dubai drivers with a long day on the road',
    angle: 'likelihood (outcome: it works in a hot car)',
    offer: 'insulated travel mug, AED 89', format: 'UGC creator, 28 s' },
  proofRefs: [proof('P1', 'proof/hot-car-test-log-2026-12-12.csv')],
  bigQuestion: 'Does iced coffee stay cold in a parked car at noon?',
  guess: 'Guess the hours. Hold the thought.',
  turn: 'Still cold at the six hour mark, on our own log.',
  onScreen: 'Cold coffee in a hot car',
  firstFrame: 'Creator holds a mug up beside a dashboard thermometer',
  hooks: {
    H1: { say: 'Two warm coffees in the bin this week. Same you?',
      visual: 'Creator pours a warm coffee into a bin, shrugs',
      onScreen: 'Warm coffee again? Same.' },
    H2: { say: 'Does iced coffee survive a car at noon in Dubai?',
      visual: 'Dashboard thermometer, the mug in the cup holder',
      onScreen: 'Iced coffee in a noon car' },
    H3: { say: 'I tested this mug for six hours. Guess the result.',
      visual: 'Creator taps a stopwatch next to the mug',
      onScreen: 'Six hour mug test, guess' } },
  lead: [
    L(0, 3, 'Two warm coffees in the bin this week. Same you?',
      'Creator tips a warm coffee into a bin', 'own', { open: true }),
    L(3, 7, 'So I left this mug in the car at noon.',
      'Mug in the cup holder, thermometer on the dash', 'own'),
    L(7, 11, 'I logged it every hour, and the file is dated.',
      'Phone with the hourly log, date visible', 'own',
      { claim: true, proof: 'P1' })],
  body: [
    L(11, 15, 'Okay, so what do you think the six hour mark shows?',
      'Creator leans to the camera, eyebrows up', 'own', { open: true }),
    L(15, 20, 'Still cold. The ice was still there, I checked.',
      'Close-up of ice in a clear lid', 'own'),
    L(20, 24, 'It is AED 89, and it fits the cup holder.',
      'Mug slides into the cup holder', 'own', { claim: true, proof: 'P1' }),
    L(24, 26, 'My coworker asked where I got it.',
      'Coworker points at the mug in a car park', 'own', { open: true })],
  cta: { say: 'Order it from the link in this ad.',
    place: 'The shop page behind the ad link',
    after: 'You pick a colour and pay on the next screen.' },
  versions: { name: 'ugc-mug-V1-H2-C1' } };

export const GOOD = { CAFE, CLINIC, UGC };

const clone = (x) => JSON.parse(JSON.stringify(x));
const with_ = (f) => { const s = clone(CAFE); f(s); return s; };

/** One planted bad script for each rule: `[rule, script]`. */
export const BAD = [
  ['missing-field', with_((s) => { delete s.person.whyNow;
    delete s.hooks.H3; })],
  ['no-proof', with_((s) => { s.body[1].claim = true;
    s.body[1].proof = 'P9'; })],
  ['no-proof', with_((s) => { s.proofRefs[0].status = 'never'; })],
  ['long-sentence', with_((s) => { s.body[1].say = 'The order is poured '
    + 'while you are still standing in the lobby waiting for the lift to '
    + 'arrive and the rest of the team to wake up properly.'; })],
  ['no-open-question', with_((s) => { for (const l of [...s.lead,
    ...s.body]) { l.open = false; l.say = l.say.replace('?', '.'); }
    s.body[3].t1 = 40; })],
  ['many-asks', with_((s) => { s.cta.say = 'Call us or book online '
    + 'today.'; })],
  ['no-picture', with_((s) => { s.body[2].picture = ''; })],
  ['bad-picture-source', with_((s) => { s.body[0].from = 'celebrity'; })],
  ['onscreen-length', with_((s) => { s.onScreen = 'Get your coffee '
    + 'before your nine o\'clock stand-up now'; })]];
