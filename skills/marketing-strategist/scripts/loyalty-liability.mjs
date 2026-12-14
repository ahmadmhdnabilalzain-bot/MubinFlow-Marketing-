// Loyalty sums: points liability, award allocation, cost of reward.
// Usage:
//   node loyalty-liability.mjs liability <points> <aedPerPoint> <redeemRate>
//   node loyalty-liability.mjs allocate <salePrice> <goodsValue> <awardValue>
//   node loyalty-liability.mjs cost <earnPerAed> <aedPerPoint> <redeemRate>
// A method check, not accounting advice: the client's adviser confirms.
import { pathToFileURL } from 'node:url';

function need(name, v, { min = 0, max = Infinity } = {}) {
  if (!Number.isFinite(v) || v < min || v > max) {
    throw new Error(`${name} must be a number from ${min} to ${max}`);
  }
}

// Expected cost of points still outstanding (the unredeemed share is
// breakage). redeemRate is the share expected to be used, 0 to 1.
export function liability({ points, aedPerPoint, redeemRate }) {
  need('points', points);
  need('aedPerPoint', aedPerPoint);
  need('redeemRate', redeemRate, { max: 1 });
  return round(points * aedPerPoint * redeemRate);
}

// Split one sale between the goods and the award credits on their
// stand-alone values, as the relative-value method does [S9202][S9203].
export function allocate({ salePrice, goodsValue, awardValue }) {
  need('salePrice', salePrice);
  need('goodsValue', goodsValue);
  need('awardValue', awardValue);
  const total = goodsValue + awardValue;
  if (total === 0) throw new Error('values sum to zero');
  const award = round((salePrice * awardValue) / total);
  return { goods: round(salePrice - award), award };
}

// Cost of reward as a share of spend.
export function rewardCost({ earnPerAed, aedPerPoint, redeemRate }) {
  need('earnPerAed', earnPerAed);
  need('aedPerPoint', aedPerPoint);
  need('redeemRate', redeemRate, { max: 1 });
  return earnPerAed * aedPerPoint * redeemRate;
}

const round = (x) => Math.round(x * 100) / 100;

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [cmd, a, b, c] = process.argv.slice(2);
  const [x, y, z] = [a, b, c].map(Number);
  if (cmd === 'liability') {
    console.log(liability({ points: x, aedPerPoint: y, redeemRate: z }));
  } else if (cmd === 'allocate') {
    console.log(JSON.stringify(allocate(
      { salePrice: x, goodsValue: y, awardValue: z })));
  } else if (cmd === 'cost') {
    console.log((rewardCost(
      { earnPerAed: x, aedPerPoint: y, redeemRate: z }) * 100)
      .toFixed(2) + ' percent of spend');
  } else {
    console.error('commands: liability, allocate, cost');
    process.exit(1);
  }
}
