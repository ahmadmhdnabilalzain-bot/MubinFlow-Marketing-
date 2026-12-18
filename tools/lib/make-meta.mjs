// LEDGER 4pt (am-5): a document filed for a client says nothing of the
// agent's own tools or session. The patterns live here, once; `make`
// checks every document it files (and the business read) against them.

/** A tool's name as the host gives it: a prefix and a snake_case verb. */
const TOOL = '(?:task|artifact|signoff|web|site|reply|message|comment'
  + '|brand|asset|picture|profile|memory|intake)_[a-z]+(?:_[a-z]+)*'
  + '|`[a-z]+(?:_[a-z]+)+`';
const NOT = "(?:could not|couldn't|can't|cannot|can not|unable to"
  + "|wasn't able to|was not able to)";
const IS_NOT = "(?:isn't|is not|aren't|are not|wasn't|was not)";

/** The patterns, each with what it names. */
export const META = [
  ['a tool name', new RegExp(`\\b(?:${TOOL})`, 'i')],
  ['"in this session"', /\b(?:in|during|for) this session\b/i],
  ['a tool that could not be called',
    new RegExp(`\\b${NOT}\\s+(?:call|invoke)\\b`, 'i')],
  ['"I could not ..."', new RegExp(`\\bI\\s+${NOT}\\s+(?:call|invoke`
    + '|access|use|run|open|reach|fetch|read)\\b', 'i')],
  ['"isn\'t available"', new RegExp(`\\b${IS_NOT}\\s+available\\s+`
    + '(?:in|to me|here)\\b', 'i')],
  ['"as an AI"', /\bas an? (?:ai|language model|assistant)\b/i],
  ['a language model', /\blanguage model\b/i],
  ['a tool call', /\btool[- ]calls?\b|\b(?:my|your|available) tools?\b/i],
  ['an apology', new RegExp("\\bI apologi[sz]e\\b|\\bapologies for the "
    + "(?:error|confusion)\\b|\\bsorry for the confusion\\b", 'i')],
];

const strings = (v) => (typeof v === 'string' ? [v]
  : Array.isArray(v) ? v.flatMap(strings)
    : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);

/** Every string of a document body (or the text itself), one a line. */
export const textOf = (v) => strings(v).join('\n');

/** What a filed document says of the agent's own tools or session; one
 * line each, with the words found. Empty when it says none. */
export function metaFaults(text) {
  const out = [];
  for (const [what, re] of META) {
    const m = re.exec(text);
    if (m) {
      out.push(`you wrote about ${what} ("${m[0].slice(0, 60)}"): a `
        + 'client document says nothing of your tools or session; say '
        + 'what the client needs, and write "not known" and who is '
        + 'asked for what you could not find');
    }
  }
  return out;
}
