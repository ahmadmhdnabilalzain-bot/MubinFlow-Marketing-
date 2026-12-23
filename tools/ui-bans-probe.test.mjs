// The shared runtime asks once whether WebGL exists and lets the context
// go: that is no graphics use (4sh 67). Anything that keeps the context,
// draws with it or builds a renderer is still held to the budget.
import test from 'node:test';
import assert from 'node:assert/strict';
import { webglBudget } from './lib/ui-bans-media.mjs';

const found = (text) => webglBudget({ text }).length > 0;
const MINIFIED = 'function W(e=document){try{let n=e.createElement('
  + '"canvas"),t=n.getContext("webgl2")||n.getContext("webgl");return '
  + 't?.getExtension?.("WEBGL_lose_context")?.loseContext(),!!t}'
  + 'catch{return!1}}';
const SOURCE = `const canvas = doc.createElement("canvas");
  const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
  gl?.getExtension?.("WEBGL_lose_context")?.loseContext();
  return !!gl;`;

test('a support check that lets its context go is not graphics use', () => {
  assert.equal(found(MINIFIED), false);
  assert.equal(found(SOURCE), false);
});

test('planted: real use beside or inside the check still fails', () => {
  const drawn = 'const t=c.getContext("webgl2")||c.getContext("webgl");'
    + 't.clear(t.COLOR_BUFFER_BIT);t.drawArrays(t.TRIANGLES,0,3)';
  assert.equal(found(drawn), true);
  assert.equal(found(`${MINIFIED}\nconst gl=c.getContext("webgl2");`), true);
  assert.equal(found(`${MINIFIED}\nnew WebGLRenderer({canvas})`), true);
  // keeping the context after the check is use
  assert.equal(found(MINIFIED.replace('!!t}', '(window.gl=t),!!t}')), true);
  assert.equal(found(SOURCE.replace('return !!gl;', 'draw(gl);')), true);
});
