// Small scanners shared by the UI-ban detectors: lines, CSS blocks and
// declarations (plain CSS and JSX/JS style objects).
export function lineIndex(text) {
  const starts = [0];
  for (let i = 0; i < text.length; i++) {
    if (text.charCodeAt(i) === 10) starts.push(i + 1);
  }
  return (idx) => {
    let lo = 0;
    let hi = starts.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (starts[mid] <= idx) lo = mid; else hi = mid - 1;
    }
    return lo + 1;
  };
}

const kebab = (s) => s.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
const DECL = /([A-Za-z][A-Za-z-]*)\s*:\s*['"`]?([^;}\n]*)/g;

// Every declaration of the named properties, with its line.
export function declarations(text, props) {
  const at = lineIndex(text);
  const out = [];
  for (const m of text.matchAll(DECL)) {
    const prop = kebab(m[1]).toLowerCase();
    if (props.has(prop)) {
      out.push({ prop, value: m[2], line: at(m.index), index: m.index });
    }
  }
  return out;
}

const BRACE = /[{}]/g;

// CSS rule blocks: selector, body, and where the body sits. One pass
// over the braces: the old pattern /([^{}]+)\{([^{}]*)\}/ was quadratic
// on a large file with no braces (a 1 MB svg held up the whole check).
export function ruleBlocks(text) {
  const at = lineIndex(text);
  const out = [];
  let from = 0;
  let open = text.indexOf('{');
  const fromOf = (o, lo) => {
    let i = o;
    while (i > lo && text[i - 1] !== '}') i--;
    return i;
  };
  if (open !== -1) from = fromOf(open, 0);
  while (open !== -1) {
    BRACE.lastIndex = open + 1;
    const close = BRACE.test(text) ? BRACE.lastIndex - 1 : -1;
    if (close !== -1 && text[close] === '}' && open > from) {
      const sel = text.slice(from, open);
      const selector = sel.replace(/\/\*[\s\S]*?\*\//g, '').trim();
      const start = open + 1;
      out.push({ selector, body: text.slice(start, close), start,
        end: close, line: at(from + sel.length - sel.trimStart().length) });
    }
    if (close === -1) break;
    if (text[close] === '{') { from = open + 1; open = close; } else {
      open = text.indexOf('{', close + 1);
      if (open !== -1) from = fromOf(open, close + 1);
    }
  }
  return out;
}

export function blockOf(blocks, index) {
  return blocks.find((b) => index >= b.start && index <= b.end);
}

// The text of a balanced (...) group starting at the open bracket.
export function balanced(text, open) {
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    if (text[i] === '(') depth++;
    else if (text[i] === ')' && --depth === 0) {
      return text.slice(open, i + 1);
    }
  }
  return text.slice(open);
}

export const isCommentLine = (l) => /^\s*(\/\/|\/\*|\*|<!--)/.test(l);
