# Micro-starter

A one-page brand site with purposeful microinteractions, built with
Vite, TypeScript and Motion. It is a starting point: the brand name is
the placeholder "Studio name" and every line of copy is meant to be
replaced with the client's own words before anything ships.

This starter is a ground, not the depth of a brand website (`LEDGER.md`
5bb): such a site also carries live 3D, film or 3D made in advance.

## What is in it

- Hero of type and actions on a plain ground (nothing drawn, 5bc).
- A team list with a filter and a row that becomes its own page, using
  View Transitions in one document.
- Five process steps (the only numbered list).
- An accent band with a brief form: underline fields with live checks,
  on and off toggles, tabs, and a send button that shows loading, done
  and error.
- A cursor companion, pointer light, press depth, staged entrances and
  a calm path for reduced motion.

## How the agent uses it

Seed a workspace from this folder with `site_workspace`, then install, build and
preview through the same tool. Check the result with `site_check` at every width
of the list (320, 390, 768, 1024, 1440, 1920 px and a phone held sideways). The
recipe `library/craft/cap-micro.md` explains each interaction and when to use
it. Stills of the starter are in `shots/`.

## Where things live

- Copy: `index.html` (hero, process, form labels, footer) and
  `src/team.ts` (the roles, their one-line summaries and details).
- Colour, durations, curves and springs: `src/tokens.css`, nowhere else.
- Layout of each section: `src/page.css`.
- Form: `src/brief.ts`. `SUBMIT_URL` at the top of that file is empty,
  so the form sends nothing and says it is not connected. Set it to
  the client's endpoint, submit a test brief and confirm it arrives.
  "Brief sent" shows only after the endpoint answers with success.
- Interactions: one small file each in `src/` (button, inputs, cursor,
  light, enter, vt).

## Before it ships

Replace the placeholder name and all copy, add the client's real
imagery, wire the form, run `site_check`, and confirm reduced motion
still shows every state. Keep the tokens as the single source of times.
