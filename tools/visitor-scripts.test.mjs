// Safari before 16.4 cannot read a regular expression with a lookbehind:
// the whole script then fails and the page's forms are dead. No script
// we ship to a visitor may hold one: the sources that run in a browser,
// the runtime bundle as the assembler makes it, the contact page's
// script and every template's script.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { register } from 'tsx/esm/api';
import { ADAPTERS } from './lib/web-runtime/registry.mjs';
import { bundle } from './lib/web-bundle.mjs';
import { scriptOf } from './lib/site-build/pages/script.mjs';

register();
const ROOT = path.resolve(import.meta.dirname, '..');
const LOOKBEHIND = /\(\?<[=!]/;

const CLIENT = ['site-runtime', 'site-shaders', 'scroll-kit', 'ui-micro',
  'ui-motion', 'ui-library', 'scene-events', 'cursor-library',
  'shader-library', 'shader-extra', 'embed-targets', 'layer-stack',
  'proof-cafe', 'proof-clinic', 'proof-gpu', 'proof-law', 'proof-scroll',
  'page-templates'].map((p) => `packages/${p}/src`)
  .concat('tools/lib/web-runtime', 'tools/lib/site-build/pages/client',
    'packages/site-forms/src');

const files = (dir) => fs.readdirSync(dir, { withFileTypes: true })
  .flatMap((e) => e.isDirectory() ? files(path.join(dir, e.name))
    : [path.join(dir, e.name)]);

test('no source that runs in a browser holds a lookbehind', () => {
  const found = CLIENT.flatMap((d) => files(path.join(ROOT, d)))
    .filter((f) => /\.(tsx?|m?js)$/.test(f) && !/\.test\./.test(f))
    .filter((f) => LOOKBEHIND.test(fs.readFileSync(f, 'utf8')))
    .map((f) => path.relative(ROOT, f));
  assert.deepEqual(found, []);
});

test('the runtime bundle with every block holds none', async () => {
  const entries = [...new Map(Object.values(ADAPTERS)
    .map(([file, name]) => [`${file} ${name}`, [file, name]])).values()];
  const source = entries.map(([file, name], i) => `import { ${name} as b${i
  } } from "${ROOT}/tools/lib/web-runtime/${file}";`).join('\n')
    + `\nglobalThis.blocks = [${entries.map((_, i) => `b${i}`)}];`;
  const code = String(await bundle(source));
  const at = code.search(LOOKBEHIND);
  assert.equal(at, -1, code.slice(Math.max(0, at - 80), at + 40));
});

test('the page scripts of a built site and a template hold none',
  async () => {
    const contact = scriptOf({ key: 'contact' },
      { formKey: 'contact', first: { groups: [] } });
    assert.ok(contact.includes('card'));
    assert.doesNotMatch(contact, LOOKBEHIND);
    const { MARKETING_TEMPLATES, marketingTemplateRender } = await import(
      '../packages/page-templates/src/index.ts');
    for (const { id } of MARKETING_TEMPLATES) {
      assert.doesNotMatch(marketingTemplateRender(id, { preview: true })
        .html, LOOKBEHIND, id);
    }
  });
