# MubinFlow - Marketing

An AI marketing agency for businesses in the United Arab Emirates:
a roster of specialist agents, each with a senior-level knowledge
pack, an order of work with reviews and sign-offs, and a studio
that renders what they make. It is the "Social media and digital
marketing" module group of the MubinFlow platform.

The product is called "MubinFlow - Marketing" (Arabic "مبين فلو -
التسويق" [AU]). It runs as an extension of the main MubinFlow app on
www.mubinflow.ae at `/marketing`. The web app (`apps/web`) reads the
base path from `MARKETING_BASE_PATH` (default `/marketing`; an empty
value serves it at the root).

The product is in development. Nothing here is offered for use,
and all rights are reserved.

## Where to start

- `HANDOVER.md`: the current state, what is merged, what is in
  hand, and how to run things.
- `LEDGER.md`: every decision of the owner and of the lead, in
  order, with the owner's words kept under `docs/direction/`.
- `docs/plan/stronger-than-any-agency.md`: the plan and what it is
  measured by.
- `CLAUDE.md`: how work is done in this repository.

## What is in it

| Folder | What it holds |
| --- | --- |
| `skills/` | The knowledge packs, one for each agent, and shared packs |
| `evals/` | Scenarios and rubrics for each pack |
| `agents/` | The agent files, generated from the data in `org/` |
| `org/` | The roster, the documents, the order of work, the policy |
| `protocol/` | The rules of the house every agent works under |
| `packages/contract` | The shapes of every document, tool and record |
| `packages/engine` | The rules: who may do what, when, and what waits |
| `packages/marketing` | The services, the tool host and the ports |
| `packages/studio` | The renderer, its effect families, sound and 3D |
| `packages/runner` | Runs an agent with its pack and its tools |
| `packages/pilot` | Drives one client from a folder and builds its page |
| `packages/*` (others) | Adapters: storage, viewers, made media, readers |
| `docs/briefs/` | One brief for each unit of work |
| `docs/research/` | Notes the work rests on, with their sources |
| `docs/owner/` | Steps and letters that only the owner can action |
| `tools/` | The checkers |

## Checks

A fresh machine needs these system packages and one fetch first (the
same list as `.github/workflows/check.yml`): `ffmpeg`, `hunspell`,
`hunspell-ar` (the Arabic spell check runs on the `hunspell` command) and
`espeak-ng` (the speech stand-in of the film tests),
and the fonts and test media of the renderer
(`node packages/studio/scripts/fetch-assets.mjs`).

```
sudo apt-get install -y --no-install-recommends \
  ffmpeg hunspell hunspell-ar espeak-ng
pnpm install --frozen-lockfile
node packages/studio/scripts/fetch-assets.mjs
npm run check
```

`node tools/check-lines.mjs` checks line length alone, and
`node tools/validate-pack.mjs skills/<pack>` one pack.
