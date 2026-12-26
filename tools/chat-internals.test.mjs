// The last guard before a reply leaves: honest sentences pass, our
// workings never do, and every tool name the runner defines counts.
import 'tsx';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { test } from 'node:test';
import { showsInternals } from './lib/chat-stuck.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const HONEST = [
  'We build apps/websites for your shop.',
  'Add your open jobs/careers page.',
  'Which tools/software do you use now?',
  'We have packages/plans for every budget.',
  'Tell us your skills/experience.',
  'Please upload the docs/photos you have.',
  'Your page: https://demo.example/docs/menu',
  'Your page is demo.example/jobs/chef',
  'your logo.png arrived',
  'أرسل لنا docs/صور',
  'Your menu is at www.example.ae/menu/today.json already.',
  'Visit https://mubin.example/docs/how/to.md for the steps.',
  'Open example.com/apps/shop/page when you can.',
  'The logo file logo.png arrived, and/or send another.',
  'We are closed on 24/12 and open again on 2/1.',
  'Half of it, 1/2, is paid first.',
  'It is AED/month, as on the price page.',
  'Please send menu.pdf when you can.',
  'سنرسل لك الملف logo.png غدا.',
  'الأسعار بالدرهم/شهر كما في الصفحة.',
  'متى تريد التسليم: قبل/بعد العيد؟',
  'Our account manager will read it.',
  'Do you want a web developer to add it?',
  'Your site is at https://shop.example/tools/lib/page.ts',
  'Send it as video.mp4 or photo.jpg.',
  'We open 9/5, closed Fri/Sat.',
  'Tell us the jobs/roles/shifts you need.',
  'Choose one of packages/basic/plus.',
  'We offer jobs/roles/shifts listings.',
  'Choose packages/basic/plus at checkout.',
  'Price: AED 1,500/month and/or 12/26/2026',
  'Call us 24/7.',
  'Upload your menu.pdf and prices.xlsx',
];
const WORKINGS = [
  '```outcomes\n{}\n```',
  'تم ذلك.\n```json\n{}\n```',
  '~~~json\n{}\n~~~',
  '{"say": "hello"}',
  '[{"a": 1}]',
  'It is in tools/lib/chat-talk.mjs.',
  'Read /home/user/repo/tools/lib/chat.mjs today.',
  'Saved at /home/user/repo/tools/lib/chat.mjs for you.',
  'See ./org/prices.json',
  'tools\\lib\\chat.mjs',
  'Look under skills/client-onboarding/frameworks.',
  'Look in skills/client-onboarding.',
  'It is under packages/contract now.',
  'I saved it in /tmp/x',
  'The log is in /var/log/app.',
  'It is in C:\\Users\\x\\a.txt',
  'I updated order.json for you.',
  'The row is in held.json.',
  'See jobs/C-0012-J001 for it.',
  'I ran artifact_submit for you.',
  'I used artifact_read first.',
  'I ran knowledge_search first.',
  'The mf_locale tool said so.',
  'Passed to client-onboarding.',
  'استخدمت artifact_submit لحفظها.',
  'الملف tools/lib/chat.mjs جاهز.',
  'اسأل account-manager عن ذلك.',
  'The code is in chat-ask.mjs.',
  'See `tools/lib/chat.mjs`',
  'See **org/prices.json**',
  'It is _org/roster.json_.',
  'See [tools/lib/chat.mjs].',
  'Ran **artifact_submit**.',
  'Ran _knowledge_search_ first.',
  'تفضل\n```\nالسعر\n```',
  '~~~json\n{"a":1}\n~~~',
  'I ran artifact_read for you.',
  'الملف:tools/lib/chat.mjs،',
  'Error at /var/app/tools/lib',
  'held in order.json',
  'in jobs/C-0001-J001/order.json',
];

test('honest sentences pass', async () => {
  for (const words of HONEST) {
    assert.equal(await showsInternals(words), false, words);
  }
});

test('our workings never pass', async () => {
  for (const words of WORKINGS) {
    assert.equal(await showsInternals(words), true, words);
  }
});

test('every tool name the runner defines counts', async () => {
  const found = execFileSync('git', ['grep', '-hoE',
    '\\{ name: "[a-z]+(_[a-z0-9]+)+"', '--', 'packages/runner/src'],
  { cwd: ROOT, encoding: 'utf8' }).match(/[a-z]+(_[a-z0-9]+)+/g) ?? [];
  assert.ok(found.includes('knowledge_search'), found.join());
  for (const name of new Set(found)) {
    assert.equal(await showsInternals(`I ran ${name}.`), true, name);
  }
});
