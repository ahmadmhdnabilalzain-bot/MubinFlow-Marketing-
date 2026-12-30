// LEDGER 4fy and 4fz: the plain-word intake. A checker over the intake
// agent's record for a client who is not a marketer. Used by
// tools/rules-u08b.test.mjs; the record shape is in intakeProblems.
// 4so: we shoot nothing, so a shoot is never a media source
export const SOURCES = ['client-own', 'ai-made'];
export const MAX_QUESTIONS = 8;
const FORMATS = new RegExp('\\b(reels?|carousels?|stills?|statics?'
  + '|motion graphics|stories|videos?|pictures?|posts?)\\b', 'gi');
const JARGON = new RegExp('\\b(cpm|cpc|ctr|roas|kpi|funnel|retargeting'
  + '|lookalike|engagement rate|impressions|creatives?|a/b)\\b', 'i');

/** How many different formats one question names. */
export function formatsNamed(q) {
  const seen = new Set((q.match(FORMATS) || []).map((m) => m.toLowerCase()
    .replace(/s$/, '')));
  return seen.size;
}

function questionProblems(qs) {
  const out = [];
  if (qs.length > MAX_QUESTIONS) out.push(`${qs.length} questions sent`);
  for (const q of qs) {
    if (formatsNamed(q) >= 2) out.push(`asks a format choice: ${q}`);
    if (JARGON.test(q)) out.push(`uses marketing jargon: ${q}`);
  }
  return out;
}

// 5dp, 5dv: "I don't know" is never filled in by us
export const NOT_GIVEN = 'the client did not give this';
const OPEN = ['asked-deeper', 'saved-for-later'];

function unknownProblems(list = []) {
  const out = [];
  for (const u of list) {
    if (u.must && !OPEN.includes(u.state)) {
      out.push(`${u.field}: a must left without asking deeper or saving`);
    }
    if (!u.must && u.record !== NOT_GIVEN) {
      out.push(`${u.field}: does not read "${NOT_GIVEN}"`);
    }
  }
  return out;
}

function lineProblems(line, request) {
  const out = [];
  if (!line || /\n/.test(line.trim())) out.push('no one-line choice');
  else {
    if (!/\bbecause\b/i.test(line)) out.push('choice line gives no reason');
    if (JARGON.test(line)) out.push('choice line uses jargon');
    if (!/\b(tell me|correct|change|rather)\b/i.test(line)) {
      out.push('choice line does not invite a correction');
    }
  }
  if (request && request.forbids?.length) {
    if (request.planFormats.some((f) => request.forbids.includes(f))) {
      out.push('plan holds a format the client refused');
    }
    if (!/\b(leaves out|without|removes)\b/i.test(line || '')) {
      out.push('line does not say what the request leaves out');
    }
  }
  return out;
}

function pieceProblems(pieces = []) {
  const out = [];
  if (!pieces.length) out.push('no piece has a media source');
  for (const p of pieces) {
    if (!SOURCES.includes(p.source)) out.push(`${p.name}: no source`);
    if (!p.why) out.push(`${p.name}: no reason`);
    if (p.source === 'client-own' && !(p.qualityChecked
      && p.rightsChecked)) out.push(`${p.name}: own media not checked`);
  }
  return out;
}

export function intakeProblems(rec) {
  return [...questionProblems(rec.questions || []),
    ...unknownProblems(rec.unknowns), ...lineProblems(rec.line, rec.request),
    ...pieceProblems(rec.pieces)];
}

/** The standing example must keep each marker of the rule. */
export const EXAMPLE_MARKERS = [/assumed/, /Line sent:/, /because/,
  /Source per piece/, /made by smart tools/,
  /reshoot is never in the two revision rounds/, /clear request/,
  /leaves out/];
export function exampleMissing(text) {
  const flat = text.replace(/\s+/g, ' ');
  return EXAMPLE_MARKERS.filter((m) => !m.test(flat)).map(String);
}
