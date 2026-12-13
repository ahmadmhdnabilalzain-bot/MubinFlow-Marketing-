// Joint chance of two paths that merge. Usage:
//   node joint-chance.mjs <p1> <p2> [--shared] [--buffer-days N]
// p1, p2: chance each path lands by the date, 0 to 1 (or 1 to 100).
// Nothing shared: the joint chance is the product. Shared resource or
// approver: the product overstates the risk of missing, so the joint
// chance lies between the product and the lower of the two. Promise
// at the product's confidence and say which assumption you made.
import { pathToFileURL } from "node:url";

const norm = (p) => {
  const n = Number(p);
  if (!Number.isFinite(n) || n <= 0 || n > 100) {
    throw new Error(`chance out of range: ${p}`);
  }
  return n > 1 ? n / 100 : n;
};

const pct = (x) => `${Math.round(x * 1000) / 10}%`;

export function jointChance(p1, p2, opts = {}) {
  const a = norm(p1);
  const b = norm(p2);
  const product = a * b;
  const lowerOfTwo = Math.min(a, b);
  const shift = Number(opts.bufferDays ?? 0);
  return {
    product,
    lowerOfTwo,
    shared: Boolean(opts.shared),
    promiseAt: product,
    dateShiftDays: shift,
    assumption: opts.shared
      ? "shared resource or approver: joint chance lies between "
        + `${pct(product)} and ${pct(lowerOfTwo)}`
      : `nothing shared: joint chance is the product ${pct(product)}`,
  };
}

export function report(r) {
  return [
    `product: ${pct(r.product)}`,
    `lower of the two: ${pct(r.lowerOfTwo)}`,
    `assumption: ${r.assumption}`,
    `promise the date at: ${pct(r.promiseAt)} confidence`,
    `date shift if buffer added: ${r.dateShiftDays} working days later`,
  ].join("\n");
}

function main(argv) {
  const nums = argv.filter((x) => !x.startsWith("--"));
  const i = argv.indexOf("--buffer-days");
  const bufferDays = i >= 0 ? argv[i + 1] : 0;
  const shared = argv.includes("--shared");
  const r = jointChance(nums[0], nums[1], { shared, bufferDays });
  console.log(report(r));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main(process.argv.slice(2));
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
