// Writes measured.md from measured.json and ai-answers.json.
import fs from 'node:fs';
const here = (f) => new URL(f, import.meta.url);
const m = JSON.parse(fs.readFileSync(here('./measured.json'), 'utf8'));
const out = [`# Measured, ${m.measuredOn}`, '', m.how, '',
  '## Speed and vitals (phone window, median of 3)', '',
  '| Site | TTFB ms | LCP ms | CLS | Requests | KB | LCP | TTFB |',
  '| --- | --- | --- | --- | --- | --- | --- | --- |'];
for (const r of m.rows) {
  const s = r.speed;
  out.push(`| ${r.host} | ${s.ttfbMs} | ${s.lcpMs} | ${s.cls} | `
    + `${s.requests} | ${s.transferKb} | ${s.bands.lcp} | `
    + `${s.bands.ttfb} |`);
}
out.push('', '## Search basics read from the home page and root files', '',
  '| Site | Schema types | hreflang | Arabic page | llms.txt | '
  + 'llms-full | Sitemap URLs | AI crawlers blocked | Readiness |',
  '| --- | --- | --- | --- | --- | --- | --- | --- | --- |');
for (const r of m.rows) {
  out.push(`| ${r.host} | ${r.jsonld.types.join(', ')} | `
    + `${r.hreflang.length} | ${r.arabic ? 'yes, rtl' : 'none found'} | `
    + `${r.llmsTxt ? r.llmsTxt.sections + ' sections' : 'none'} | `
    + `${r.llmsFull ? 'yes' : 'no'} | ${r.sitemap?.urls ?? 'none'} | `
    + `${r.aiCrawlerBlocks.length} | ${r.readinessScore} |`);
}
if (fs.existsSync(here('./ai-answers.json'))) {
  const a = JSON.parse(fs.readFileSync(here('./ai-answers.json'), 'utf8'));
  out.push('', `## AI answers, ${a.ranOn}`, '',
    `${a.answers.length} answers, ${a.runsPerPrompt} runs per question. `
    + 'Gemini: not measured (paid calls closed, 423; Arabic never goes '
    + 'to Google, LEDGER 4mn). Claude asked without web search.', '',
    '| Engine | Language | Runs | Client named or cited | Rivals named |',
    '| --- | --- | --- | --- | --- |');
  for (const s of a.scores) {
    out.push(`| ${s.engine} | ${s.lang} | ${s.runs} | `
      + `${Math.round(s.appearance * 100)}% | `
      + `${s.rivals.map((x) => `${x.name} ${x.runs}`).join(', ') || 'none'}`
      + ' |');
  }
}
fs.writeFileSync(here('./measured.md'), out.join('\n') + '\n');
