// The parts of a page the look cannot walk into: a shadow tree (open,
// closed or declared in the markup) or a frame that is no file of the build,
// found in the browser's own tree. One that could answer a pointer or a key,
// or whose styles cannot be read, is named with its source for the reviewer:
// its states were not tried. A frame showing a page of the build is that
// page, looked at as itself.

/** Run on a shadow root or a frame's document: false only where nothing in
 * it can react and all its styles were read. */
function reacts() {
  const CLICK = 'a[href], button, input, select, textarea, summary, '
    + '[tabindex], [part], [onclick], [onmouseover], [onmouseenter], '
    + '[onpointerover], [onpointerenter], [data-mf-over]';
  const answers = (rules) => [...rules].some((r) =>
    /:(hover|focus|active|host)/.test(r.selectorText ?? '')
    || answers(r.cssRules ?? [])
    || (r.styleSheet !== undefined && answers(r.styleSheet.cssRules)));
  try {
    const unread = [...this.querySelectorAll('link[rel~="stylesheet"]')]
      .some((l) => !l.sheet);
    return unread || Boolean(this.querySelector(CLICK))
      || [...this.styleSheets, ...this.adoptedStyleSheets]
        .some((s) => answers(s.cssRules));
  } catch {
    return true;
  }
}

/** Every shadow tree and frame under `node`, with the tag that holds it. */
function inside(node) {
  const trees = (node.shadowRoots ?? [])
    .filter((s) => s.shadowRootType !== 'user-agent');
  const frame = node.contentDocument ? [node.contentDocument] : [];
  return [
    ...trees.map((at) => ({ at, kind: 'a shadow tree', tag: node.localName })),
    ...frame.map((at) => ({ at, kind: 'a frame', tag: node.localName })),
    ...[...(node.children ?? []), ...trees, ...frame].flatMap(inside),
  ];
}

/** Run on a shadow root or a frame's document: its markup and styles. */
function source() {
  const sheets = [...(this.adoptedStyleSheets ?? [])].flatMap((s) =>
    [...s.cssRules].map((r) => r.cssText));
  return [this.documentElement?.outerHTML ?? this.innerHTML, ...sheets]
    .join('\n');
}

// a frame on a page of the build (looked at as that page), or one whose
// address was not let through; a drawing or other file it shows is neither
const ownPage = (at) => /^chrome-error:|^https?:[^?#]*(\/|\.html?)([?#]|$)/i
  .test(at.documentURL ?? '');

// the name of the file a frame shows, where it is one the build serves
const served = (at) => /^https?:[^?#]*\/([^/?#]+)/.exec(
  at.documentURL ?? '')?.[1];

/** [{ kind, tag, source, file? }] of what of the page cannot be tried;
 * `file`: a file of the build a frame shows, which nothing looks at. */
export async function walled(page) {
  const cdp = await page.context().newCDPSession(page);
  const call = async (objectId, fn) => (await cdp.send(
    'Runtime.callFunctionOn', { objectId, returnByValue: true,
      functionDeclaration: fn.toString() })).result.value;
  try {
    const { root } = await cdp.send('DOM.getDocument',
      { depth: -1, pierce: true });
    const got = [];
    for (const { at, kind, tag } of inside(root)) {
      if (ownPage(at)) continue;
      const { object } = await cdp.send('DOM.resolveNode',
        { backendNodeId: at.backendNodeId });
      if (await call(object.objectId, reacts) !== false) {
        got.push({ kind, tag, source: await call(object.objectId, source)
          ?? 'its source could not be read',
          ...(served(at) && { file: served(at) }) });
      }
    }
    return got;
  } finally {
    await cdp.detach();
  }
}
