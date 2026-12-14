// Text and JSON output for site-bar-check.

export function formatText(url, results) {
  const lines = [`site-bar-check ${url}`];
  for (const x of results) {
    lines.push(`${x.status.padEnd(5)} ${x.id.padEnd(17)} ${x.evidence}`);
  }
  const fails = results.filter((x) => x.status === 'FAIL').length;
  const pass = results.filter((x) => x.status === 'PASS').length;
  const all = fails ? 'FAIL' : 'PASS';
  lines.push(`result: ${all} (${pass} pass, ${fails} fail)`);
  return lines.join('\n');
}

export function formatJson(url, results) {
  const failed = results.filter((x) => x.status === 'FAIL').length;
  return JSON.stringify({ url, failed, results }, null, 2);
}

export function exitCode(results) {
  return results.some((x) => x.status === 'FAIL') ? 1 : 0;
}

export function parseArgs(argv) {
  const opts = { url: null, lang: 'en', json: false };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--json') opts.json = true;
    else if (a === '--lang') {
      opts.lang = argv[i + 1];
      i += 1;
    } else if (a.startsWith('--')) throw new Error(`unknown option ${a}`);
    else if (opts.url) throw new Error('give one url only');
    else opts.url = a;
  }
  if (!opts.url) throw new Error('usage: site-bar-check <url> [--lang en|ar]');
  if (!['en', 'ar'].includes(opts.lang)) throw new Error('--lang is en or ar');
  return opts;
}
