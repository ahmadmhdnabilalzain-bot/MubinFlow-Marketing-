// A stated rate to a yearly figure, simple and compounded.
// Usage: node rate-periods.mjs <rate-percent> <period> [flat|reducing]
// period: day, week, month, quarter, half-year, year
export const PER_YEAR = {
  day: 365, week: 52, month: 12, quarter: 4, 'half-year': 2, year: 1,
};

export function yearly(rate, period, balance = 'unstated') {
  const n = PER_YEAR[period];
  if (!n) throw new Error(`unknown period: ${period}`);
  if (!Number.isFinite(rate) || rate < 0) throw new Error('bad rate');
  const simple = rate * n;
  const compounded = (Math.pow(1 + rate / 100, n) - 1) * 100;
  const ask = !['flat', 'reducing'].includes(balance);
  return {
    rate, period, balance: ask ? 'ask the client: flat or reducing' : balance,
    simple: +simple.toFixed(2), compounded: +compounded.toFixed(2),
  };
}

export function format(r) {
  return `${r.rate}% per ${r.period}; balance: ${r.balance}\n`
    + `yearly simple: ${r.simple}%\nyearly compounded: ${r.compounded}%`;
}

if (process.argv[1] && process.argv[1].endsWith('rate-periods.mjs')) {
  const [rate, period, balance] = process.argv.slice(2);
  console.log(format(yearly(Number(rate), period, balance)));
}
