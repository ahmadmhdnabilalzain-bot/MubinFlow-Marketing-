ROLE: WORKER

# Brief: the best model or tool for every kind of media (BT1)

Owner (`LEDGER.md` 4db): no cheap models. For every kind of media in
the study (`docs/benchmarks/standard.md`, `capability-gaps.md`,
`capability-gaps-2.md`) name the best model or tool today and how we
reach it.

1. List the kinds of media: at least still image (product, people,
   place, food, interiors), Arabic type in image, video by kind
   (product, character, talking head, crowd, aerial, macro, property
   walk-through, CGI or 3D, long film), lip-sync, upscaling (image,
   video), voice-over (English, Gulf Arabic), music, sound effects,
   3D from pictures, editing, captions and motion type, grading.
2. For each, compare the leading candidates on evidence: public blind
   comparisons and leaderboards (dated), the providers' own
   showcases, and samples you view with Gemini through the relay
   (POST `<relay base>/generativelanguage.googleapis.com/v1beta/models/
   <model>:generateContent`, no key header, curl; YouTube links as
   `file_data.file_uri`; low media resolution; cap USD 3; log costs;
   never write the relay address in a file).
3. Pick one best and one fall-back, with why, the limits, the route
   we have (Higgsfield, ElevenLabs, Gemini, RunPod, fal, OpenAI, our
   own Blender and edit code) or the route we lack, and the dated
   price. Where the best is not reachable through our keys, say what
   access is needed; do not sign up or pay.
4. Write `docs/benchmarks/best-tools.md` (and `-2.md` if long), and
   update `skills/generation-specialist/playbooks/choose-the-model.md`,
   `frameworks/model-facts.md` and `frameworks/model-families.md` so
   the agent always picks the best, never a cheaper draft model.
   Remove any cheap-first or draft-model advice from those files.
   One eval per rule in `evals/generation-specialist/scenarios-bt.md`
   and `rubric-bt.md`.

File set: exactly the files named here. Checks: check-lines,
check-org, `validate-pack --all`, `npm run -s gen:check`. Nothing
generated; no sign-ups; no payments. British spelling; lines at most
80 characters; no claim of compliance or certification. Branch in your
kickoff message; push only there; no pull request. 90 minutes. Report
to session `session_013JoX2f6CmJZ8tHqNeYqcwr` with send_message.
