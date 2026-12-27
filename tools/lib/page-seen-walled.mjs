// The parts of a page the look cannot walk into: every shadow tree (open,
// closed or declared in the markup) and every frame, found in the browser's
// own tree. One that could answer a pointer or a key, or whose styles cannot
// be read, means the page cannot be told.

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

/** What of the page cannot be tried, named, or nothing. */
export async function walled(page) {
  const cdp = await page.context().newCDPSession(page);
  try {
    const { root } = await cdp.send('DOM.getDocument',
      { depth: -1, pierce: true });
    for (const { at, kind, tag } of inside(root)) {
      const { object } = await cdp.send('DOM.resolveNode',
        { backendNodeId: at.backendNodeId });
      const { result } = await cdp.send('Runtime.callFunctionOn', {
        objectId: object.objectId, returnByValue: true,
        functionDeclaration: reacts.toString() });
      if (result.value !== false) {
        return `${kind} that cannot be tried (${tag})`;
      }
    }
    return undefined;
  } finally {
    await cdp.detach();
  }
}
