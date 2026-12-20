// Free part of the va-char-voice proof: the stall script of the map
// goes through the real storyboard, then planVoices binds each line to
// its character's one voice. Nothing is sent, nothing is spent.
// Run: node --import tsx lab/cap-map/video-a/va-char-voice/plan-voices.mts
import {
  emptyContinuity, planVoices, storyboard,
} from "../../../../packages/media-gen/src/index";

const SCRIPT = `Title: The Dates Stall
Outline: A Dubai market seller shows a visitor her family dates.
Character: Mariam (34): an Emirati stall owner, warm and quick
Character: Omar (40): a visitor from Abu Dhabi
INT. SOUQ STALL - DAY
Cast: Mariam, Omar
> Mariam arranges a tray of Khalas dates on the counter.
Omar: (curious) Which are the sweetest?
Mariam: (smiling) \u0647\u0630\u0647. \u0639\u0627\u0626\u0644\u062A\u064A \u062A\u0632\u0631\u0639\u0647\u0627 \u0645\u0646\u0630 \u0633\u0646\u0648\u0627\u062A.
EXT. MARINA PROMENADE - DUSK
\u25B3 Omar walks along the water holding a small box of dates.
`;
const sb = storyboard(SCRIPT, { supply: {
  Mariam: { references: ["refs/mariam.png"] },
  Omar: { references: ["refs/omar.png"] } } });
if (!sb.ok) throw new Error(sb.message);
const mk = (voiceId?: string, language: "en" | "ar" = "en") => {
  const c = emptyContinuity();
  c.characters.push({ id: "mariam", name: "Mariam (AI character)",
    references: [], ...(voiceId ? { voice: { id: voiceId,
      language: "ar" as const } } : {}) });
  c.characters.push({ id: "omar", name: "Omar (AI character)",
    references: [], voice: { id: "voice-omar-0001", language } });
  return c;
};
const show = (label: string, c: ReturnType<typeof mk>) => {
  const p = planVoices(c, sb.board.shots);
  console.log(label, JSON.stringify(p.ok ? p.jobs.map((j) => ({
    shot: j.shot, who: j.who, voice: j.voiceId, language: j.language,
    chars: j.sheet.prompt.length })) : p.problems, null, 1));
};
show("with both voices:", mk("voice-mariam-01"));
show("Mariam without a voice:", mk());
show("Omar's voice set to Arabic only:", mk("voice-mariam-01", "ar"));
