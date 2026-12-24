// Film and still figures at two paid takes, two still tries and one
// cheap movement test. Run: node <this file>. Each line prints the old
// page figure (recomputed from its parts) and the new one.
const WAN = 0.2, PASS = 0.9, TAKES = 2, TRIES = 2, STILL = 0.059;
const r = (n) => Math.round(n * 100 + 1e-7) / 100;
const usd = (n) => r(n).toFixed(2);
const row = (name, old, now) => console.log(
  `${name.padEnd(36)} ${usd(old).padStart(8)} ${usd(now).padStart(8)}`);
const sum = (...a) => a.reduce((x, y) => x + y, 0);
const billed = (sec) => sec / PASS;
// One 5 s test, Happy Wan 480p at 0.05 a second, per film.
const TEST = r(billed(5) * 0.05);
const still = (shots) => r(shots * TRIES * STILL);
row('movement test, one a film', 0, TEST);

console.log('\n# Film cost by length: s shots gen HW stills film');
const LENGTHS = [[20, 4, 7.46, 0.15, 50, 0.44], [25, 5, 7.46, 0.18, 60,
  0.54], [30, 6, 7.46, 0.21, 75, 0.65], [40, 8, 7.81, 0.27, 100, 0.87],
[45, 9, 7.81, 0.3, 110, 0.98], [60, 12, 7.81, 0.39, 150, 1.31]];
for (const [s, shots, run, vmr, oldGen, oldStills] of LENGTHS) {
  const gen = s * TAKES, hw = r(billed(gen) * WAN);
  const film = r(sum(hw, TEST, run, still(shots), vmr));
  console.log(s, shots, gen, usd(hw), usd(still(shots)), usd(film));
  row(`film ${s} s`, sum(r(billed(oldGen) * WAN), run, oldStills, vmr),
    film);
}
const first = (s) => r(billed(s) * WAN);
row('30 s film, HW', first(90), first(30 * TAKES));
row('20 s product film, HW', first(50), first(20 * TAKES));
row('20 s first-pass line', first(20), first(20));
row('20 s coverage line', first(30), first(20 * (TAKES - 1)));
row('20 s film, one take stated', sum(4.44, 7.46, 0.44, 0.15),
  sum(4.44, TEST, 7.46, still(4), 0.15));

console.log('\n# Per post');
const PIC = [4.55, r(4.44 + still(1))];
const CAR = [4.92, r(4.38 + still(5))];
row('picture', ...PIC);
row('carousel', ...CAR);
const F20 = r(sum(first(40), TEST, 7.46, still(4), 0.15));
row('20 s film', 19.16, F20);
const F30 = r(sum(first(60), TEST, 7.46, still(6), 0.21));
row('30 s film (gym, bakehouse)', 26.12, F30);
row('30 s brand film', 27.21, F30);

console.log('\n# Three months, gym');
const gym = (p, c, f, extra, month, i) => [sum(p * PIC[i], c * CAR[i],
  f * [26.12, F30][i], extra, month, 0.35),
(p + c + f + (extra ? 1 : 0)) * [4.55, PIC[1]][i] + month + 0.35,
(p + c + f + (extra ? 1 : 0)) * [26.12, F30][i] + month + 0.35];
const PERIODS = [[12, 4, 6, 0, 5.43], [10, 6, 8, 1, 5.43],
  [10, 4, 6, 0, 5.55]];
const totals = [0, 0];
PERIODS.forEach(([p, c, f, brand, month], n) => {
  const old = gym(p, c, f, brand * 27.21, month, 0);
  const now = gym(p, c, f, brand * F30, month, 1);
  totals[0] += r(old[0]);
  totals[1] += r(now[0]);
  ['as costed', 'all pictures', 'all 30 s films'].forEach((k, j) => row(
    `period ${n + 1}, ${k}`, old[j], now[j]));
});
row('three periods', ...totals);

console.log('\n# Bakehouse');
for (const [name, p, c, f] of [['brief', 5, 3, 8], ['option A', 8, 3, 5],
  ['option B', 5, 3, 6]]) {
  row(name, sum(p * 4.55, c * 4.92, f * 26.12, 5.43),
    sum(p * PIC[1], c * CAR[1], f * F30, 5.43));
}

console.log('\n# Surf school');
const hero = [sum(7.78, 0.33, 0.12, 0.04, 7.81),
  sum(first(30), TEST, still(3), 0.12, 0.04, 7.81)];
const rest = r(sum(7.46, still(6), 0.16));
const surf = [24.96, r(sum(first(60), TEST, rest))];
row('hero film generated HW', 7.78, first(30));
row('hero film', ...hero);
row('30 s film other lines', 8.29, rest);
row('30 s product film', ...surf);
const m = (i, p, c, f, h) => r(sum(p * [4.55, PIC[1]][i],
  c * [4.92, CAR[1]][i], f * surf[i], h ? r(hero[i]) : 0, 5.43));
row('month 1', m(0, 6, 0, 4, 1), m(1, 6, 0, 4, 1));
row('month 2', m(0, 8, 4, 4, 0), m(1, 8, 4, 4, 0));
row('both months', m(0, 6, 0, 4, 1) + m(0, 8, 4, 4, 0),
  m(1, 6, 0, 4, 1) + m(1, 8, 4, 4, 0));
row('month 1 all pictures', 11 * 4.55 + 5.43, 11 * PIC[1] + 5.43);
row('month 1 all films', 11 * 24.96 + 5.43, 11 * surf[1] + 5.43);

console.log('\n# Old sheet variance, Falaj Bikes (7 films of 20 s)');
const planned = billed(7 * 20 * TAKES), tests = r(7 * TEST);
const plan = r(r(planned * WAN) + tests);
row('class plan film line', 77.78, plan);
row('basis', 46.67, plan - 31.11);
row('class plan total', 214.54, 167.87 + plan - 31.11);
const got = planned + 11.1, atNew = got - 200;
const actualFilm = r(sum(40, r(atNew * 0.19), tests));
row('billed seconds', 400, got);
row('seconds at 0.19', 150, atNew);
row('cost at 0.19', 28.5, atNew * 0.19);
row('film actual', 78.5, actualFilm);
row('rate effect', -1.5, -atNew * 0.01);
const claude = 143.2;
const actual = r(sum(claude, actualFilm, 7.52, 1.05, 0.88));
row('Claude actual (example figure)', 138.2, claude);
row('actual', 226.15, actual);
row('actual less sheet', 45.78, actual - 180.37);
row('percent over', 25.4, (actual / 180.37 - 1) * 100);
row('net of 8.00 credit', 37.78, actual - 188.37);
row('net percent', 20.9, ((actual - 8) / 180.37 - 1) * 100);
row('Claude usage', 10.75, claude - 127.45);
row('Claude percent', 8.4, (claude / 127.45 - 1) * 100);
row('plan at 0.19', 210.65, 167.87 + plan - 31.11 - planned * 0.01);
row('parts add up', 45.78, sum(-12.5, r(plan - 31.11), 2.22,
  r(-atNew * 0.01), r(claude - 127.45), 0.14));
row('accepted/billed planned %', 36, 14000 / planned);
row('accepted/billed actual %', 35, 14000 / got);

console.log('\n# Service costs: still fees at two tries');
const n = (k) => r(k * STILL);
row('1: 16 hero stills', n(32), n(16));
const fee1 = [33.11, r(31.22 + n(16))];
row('1: month Fable', 149.08, 115.97 + fee1[1]);
row('1: month mix', 63.87, 30.76 + fee1[1]);
for (const [name, a, b] of [['mock-ups', 120, 60], ['refinement', 64, 32],
  ['icons', 72, 48], ['imagery', 80, 40], ['templates', 40, 20]]) {
  row(`3: ${name}`, n(a), n(b));
}
const fee3 = sum(5.9, n(60), n(32), n(48), n(40), n(20), 0.55, 0.5);
row('3: fees', 29.14, fee3);
row('3: logo Fable', 116.08, 86.94 + fee3);
row('3: logo mix', 58.32, 29.18 + fee3);
row('3: package Fable', 132.06, 86.94 + fee3 + 15.98);
row('3: package mix', 62.5, 29.18 + fee3 + 4.18);
const fee4 = r(n(80) + 6.54);
row('4: variants', n(160), n(80));
row('4: fees', 15.98, fee4);
row('4: month Fable', 170.24, 154.26 + fee4);
row('4: month mix', 63.85, 47.87 + fee4);
row('4+5: Fable', 234.29, 154.26 + fee4 + 64.05);
row('4+5: mix', 79.94, 47.87 + fee4 + 16.09);
row('6a: hero stills', n(20), n(10));
row('6a: Fable', 114.27, 113.09 + n(10));
row('6a: mix', 29.46, 28.28 + n(10));

console.log('\n# Standard pieces (cinematic reel not recut)');
const st = n(2), car = n(10);
row('static', 0.236, st);
row('carousel', 1.18, car);
const p1 = 4 * (st + car + 7.725 + 27.297);
const p2 = (mo, ci) => 6 * st + 8 * car + mo * 7.725 + ci * 27.297;
row('P1 piece sum', 36.438, p1 / 4);
row('P1', 145.75, p1);
row('P2', 291.03, p2(8, 8));
row('P2 all motion', 134.46, p2(16, 0));
row('P2 all cinematic', 447.61, p2(0, 16));
row('P1 with part one', 190.85, r(p1) + 45.1);
row('P2 with part one', 366.84, r(p2(8, 8)) + 75.81);
