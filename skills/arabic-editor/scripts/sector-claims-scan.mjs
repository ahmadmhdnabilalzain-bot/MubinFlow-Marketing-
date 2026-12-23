// Scans Arabic copy for sector claim words and wrong-meaning words, line
// by line, and ranks each hit with the pack's severity levels.
// Usage: node sector-claims-scan.mjs <file> [--islamic] [--takaful]
//   (or pipe text on stdin). Lists are in the sector term files; a hit
//   is a place to look, never a verdict.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

// Marks and tatweel off; alef, yeh, hamza-seats and teh marbuta folded,
// so one pattern fits every spelling of a word. Code points, not
// literals, so the rule is readable in review.
const FOLD = new Map([[0x623, 0x627], [0x625, 0x627], [0x622, 0x627],
  [0x626, 0x64A], [0x649, 0x64A], [0x624, 0x648], [0x629, 0x647]]);
export function norm(text) {
  let out = '';
  for (const ch of text) {
    const c = ch.codePointAt(0);
    if ((c >= 0x64B && c <= 0x652) || c === 0x670 || c === 0x640) continue;
    out += FOLD.has(c) ? String.fromCodePoint(FOLD.get(c)) : ch;
  }
  return out;
}

// when: null (always), 'islamic' (a sharia product) or 'takaful'.
export const RULES = [
  { id: 'health-cure', sector: 'health', level: 2, when: null,
    re: /علاج\s+(?:نهايي|اكيد|مضمون)|شفاء\s+(?:تام|مضمون)/u,
    fix: 'برنامج علاجي بحسب تقييم الطبيب' },
  { id: 'health-result', sector: 'health', level: 2, when: null,
    re: /(?:نتايج|نتيجه|ابتسامه)\s+(?:مضمون|فوريه)\S*/u,
    fix: 'تختلف النتائج من شخص لآخر' },
  { id: 'health-urgency', sector: 'health', level: 2, when: null,
    re: /الكميه\s+محدوده\s+جدا|سارعوا\s+(?:ب|فالفرصه)/u,
    fix: 'remove the urgency line' },
  { id: 'health-superlative', sector: 'health', level: 2, when: null,
    re: /(?:^|\s)(?:الوحيد|الفريد)(?:\s|$)|لا\s+مثيل|اجود\s+المنتجات/u,
    fix: 'describe the service, no superlative' },
  { id: 'health-safe', sector: 'health', level: 2, when: null,
    re: /بدون\s+اثار\s+جانبيه|امن\s+تماما/u,
    fix: 'remove the safety claim' },
  { id: 'guaranteed-return', sector: 'finance', level: 2, when: null,
    re: /(?:عايد|ربح|ارباح|استثمار)\s+(?:مضمون|ثابت)\S*/u,
    fix: 'عائد متوقع with the basis and date' },
  { id: 'interest-islamic', sector: 'finance', level: 2, when: 'islamic',
    re: /فايده|فوايد/u, fix: 'هامش ربح (the document\'s term)' },
  { id: 'sukuk-bond', sector: 'finance', level: 2, when: 'islamic',
    re: /سندات/u, fix: 'صكوك' },
  { id: 'takaful-premium', sector: 'finance', level: 2, when: 'takaful',
    re: /(?:^|\s)[ولب]?اقساط?(?:\s|$)|قسط\s+التامين/u,
    fix: 'مساهمة (the policy\'s word)' },
  { id: 'lifetime-warranty', sector: 'retail', level: 2, when: null,
    re: /ضمان\s+مدي?\s+الحياه/u, fix: 'state duration and cover' },
  { id: 'up-to-discount', sector: 'retail', level: 3, when: null,
    re: /حتي\s+\d+\s*%|\d+\s*%\s+حتي/u,
    fix: 'check the hero product carries the figure' },
  { id: 'warning-act', sector: 'legal', level: 4, when: null,
    re: /(?:^|\s)انذار(?:\s|$)/u, fix: 'إشعار or تنبيه' },
  { id: 'logarithm', sector: 'technology', level: 2, when: null,
    re: /لوغاريتم\S*/u, fix: 'خوارزمية (unless the text is maths)' },
  { id: 'compliance-claim', sector: 'technology', level: 2, when: null,
    re: /الامتثال\s+الكامل|متوافق\s+تماما\s+مع\s+(?:ال)?قانون/u,
    fix: 'remove; the agency claims no compliance' },
];

export function scan(text, opts = {}) {
  const on = new Set(['null']);
  if (opts.islamic || opts.takaful) on.add('islamic');
  if (opts.takaful) on.add('takaful');
  const hits = [];
  norm(text).split(/\r?\n/).forEach((line, i) => {
    for (const r of RULES) {
      if (r.when && !on.has(r.when)) continue;
      const m = line.match(r.re);
      if (m) hits.push({ id: r.id, sector: r.sector, level: r.level,
        lineNo: i + 1, match: m[0].trim(), fix: r.fix });
    }
  });
  const bySector = {};
  for (const h of hits) bySector[h.sector] = (bySector[h.sector] || 0) + 1;
  const top = hits.length ? Math.min(...hits.map((h) => h.level)) : null;
  return { count: hits.length, bySector, top, hits };
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const args = process.argv.slice(2);
  const file = args.find((a) => !a.startsWith('--'));
  const text = readFileSync(file || 0, 'utf8');
  const r = scan(text, { islamic: args.includes('--islamic'),
    takaful: args.includes('--takaful') });
  for (const h of r.hits) {
    console.log(`line ${h.lineNo} L${h.level} ${h.sector}/${h.id}: `
      + `${h.match} -> ${h.fix}`);
  }
  console.log(`${r.count} hit(s); highest level ${r.top ?? 'none'}`);
}
