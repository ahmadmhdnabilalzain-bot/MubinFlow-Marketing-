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

// CSS rule blocks: selector, body, and where the body sits.
export function ruleBlocks(text) {
  const at = lineIndex(text);
  const out = [];
  for (const m of text.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selector = m[1].replace(/\/\*[\s\S]*?\*\//g, '').trim();
    const start = m.index + m[0].indexOf('{') + 1;
    out.push({ selector, body: m[2], start, end: start + m[2].length,
      line: at(m.index + m[1].length - m[1].trimStart().length) });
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
