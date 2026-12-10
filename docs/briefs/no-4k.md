ROLE: WORKER

# Brief: no 4K unless the client asks (FR1)

Owner (`LEDGER.md` 4dc): never generate or upscale to 4K unless the
client's brief asks for it in writing. Default output is the
platform's delivery size (1080x1920 for Reels and Stories, 1080x1350
for feed portrait, 1080x1080 square, 1920x1080 landscape; the sizes in
`skills/platform-specs/` win where they differ).

Do: find every place in `skills/` and in the existing source files of
`packages/` that makes 4K (or 2160 lines, or an upscale to 4K) a
default, a recommendation, a quality bar or a price basis for
generated or delivered media, and change it to the delivery size with
the rule "4K only when the client's brief asks for it in writing". In
code, make the default size the delivery size and make 4K need an
explicit brief flag; add or update tests.

Leave alone: 4K as a camera capture setting for live shoots, as an
outdoor screen's native size when the client buys that screen, as a
fact about a model's maximum, and as history in records.

Out of scope (other units own them): `skills/generation-specialist/`,
`skills/film-editor/`, `packages/media-gen/src/index.ts`, new files in
`packages/media-gen/src/` and `packages/edit/src/`, `docs/`.

One eval item per pack changed, in that pack's `evals/<pack>/` as
`scenarios-4k.md` and `rubric-4k.md` (or the pack's question file).

Checks: the full `npm run check` (install with pnpm as the repository
does). British spelling; lines at most 80 characters. Branch in your
kickoff message; push only there; no pull request. 90 minutes. Report
to session `session_013JoX2f6CmJZ8tHqNeYqcwr` with send_message.
